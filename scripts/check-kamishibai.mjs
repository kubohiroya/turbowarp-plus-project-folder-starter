// Run on a local, trusted DSL 4 SB3. No project code is executed or published.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildSb3, validateSb3Source} from '@kubohiroya/sb3-toolchain';
import {unpackSb3, validateSourceFiles} from '@kubohiroya/sb3-toolchain/browser';
import {unzipSync, strFromU8} from 'fflate';
import {parse} from 'yaml';
import {initProject, prepareProjectFolder, toolchainVersion} from '../dist/index.js';

const input = process.argv[2];
assert.ok(input, 'node scripts/check-kamishibai.mjs <path-to-local.sb3>');
const bytes = await readFile(input);
const sha256 = createHash('sha256').update(bytes).digest('hex');
const original = unzipSync(bytes);
const json = archive => JSON.parse(strFromU8(archive['project.json']));
const project = json(original);
const runtime = project.extensionStorage.kubohiroyakamishibai4.components.kubohiroyakamishibairuntime4;
const script = runtime.source.text;
assert.equal(Buffer.byteLength(script), runtime.source.byteLength);
assert.equal(String(parse(script).kamishibai), '4.0');

const root = await mkdtemp(join(tmpdir(), 'starter-kamishibai-'));
try {
    const directory = join(root, 'repo');
    const git = (...args) => execFileSync('git', args, {cwd: directory, encoding: 'utf8'}).trim();
    // Use a temporary index baseline even without a configured Git author.
    await initProject({input, directory, commit: false});
    git('add', '--all');
    await validateSb3Source(directory);
    const outputPath = join(directory, 'dist', 'rebuilt.sb3');
    await buildSb3({sourceDirectory: directory, outputPath});
    const rebuilt = unzipSync(await readFile(outputPath));
    assert.deepEqual(Object.keys(rebuilt).sort(), Object.keys(original).sort());
    assert.deepEqual(json(rebuilt), project);
    for (const name of Object.keys(original)) {
        if (name !== 'project.json') assert.deepEqual(rebuilt[name], original[name], name);
    }
    const copy = join(root, 'copy');
    await initProject({input: outputPath, directory: copy, commit: false});
    for (const file of git('ls-files').split('\n')) {
        if (file.endsWith('.json') && file !== 'scratch-project.json') {
            assert.deepEqual(JSON.parse(await readFile(join(copy, file))), JSON.parse(await readFile(join(directory, file))), file);
        }
    }
    assert.equal(git('status', '--porcelain', '--untracked-files=all', '--', 'dist'), '');

    // Demonstrate Git's granularity only. Never build the modified JSON with stale integrity metadata.
    const file = join(directory, 'project.source.json');
    const source = await readFile(file, 'utf8');
    assert.ok(source.includes(JSON.stringify(script)));
    await writeFile(file, source.replace(JSON.stringify(script), () => JSON.stringify(script + '\n# review\n')));
    const diff = git('diff', '--numstat');
    assert.equal(diff, '1\t1\tproject.source.json');

    const probes = {};
    for (const [name, probe] of Object.entries({prepareProjectFolder, unpackSb3})) {
        try {
            const result = await probe(bytes);
            const files = result.files ?? result;
            await validateSourceFiles(files);
            assert.deepEqual(JSON.parse(strFromU8(files.get('project.source.json'))), project);
            if (original['tw-plus/workspace.json']) {
                assert.deepEqual(new Uint8Array(files.get('.tw-plus/workspace.json')), original['tw-plus/workspace.json']);
            }
            probes[name] = 'accepted';
        } catch (error) {
            if (!error.message.includes('Plus extension manifests are not supported')) throw error;
            probes[name] = error.message;
        }
    }
    console.log({sha256, toolchainVersion, entries: Object.keys(original).length, workspace: !!original['tw-plus/workspace.json'],
        yaml: runtime.source.displayName, bytes: Buffer.byteLength(script), diff, probes});
} finally {
    await rm(root, {recursive: true, force: true});
}
