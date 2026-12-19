#!/usr/bin/env node
// Counts the NoMercy.Strict findings of a C# build, for all files, a file list or a branch.
//
//   strict-count.mjs --project <sln or csproj>                  every finding of the build
//   strict-count.mjs --project <...> --files <list.txt>         only the files in the list
//   strict-count.mjs --project <...> --branch <base ref>        only the .cs files changed since the ref
//   strict-count.mjs --log <build log> [--files | --branch]     count a build log that exists
//   --max <n>                                                   exit 1 when the count is above n
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const FINDING = /^\s*(?<file>[^(\n]+)\((?<line>\d+),(?<column>\d+)\): (?:warning|error) (?<rule>NMS\d+|NA\d+|CB\d+|NT\d+):/;

function options(argv) {
    const found = {};
    for (let index = 0; index < argv.length; index += 2) {
        found[argv[index].replace(/^--/, '')] = argv[index + 1];
    }
    return found;
}

function buildLog(project) {
    const build = spawnSync(
        'dotnet',
        ['build', project, '--no-incremental', '-nologo', '-v:q', '-p:TreatWarningsAsErrors=false'],
        { encoding: 'utf8', maxBuffer: 1 << 30 },
    );
    return `${build.stdout}\n${build.stderr}`;
}

function findings(log) {
    const seen = new Map();
    for (const line of log.split('\n')) {
        const hit = FINDING.exec(line)?.groups;
        if (hit) {
            const file = resolve(hit.file.trim());
            seen.set(`${file}:${hit.line}:${hit.column}:${hit.rule}`, { file, rule: hit.rule });
        }
    }
    return [...seen.values()];
}

function listedFiles(path) {
    return readFileSync(path, 'utf8').split('\n').map(line => line.trim()).filter(Boolean).map(line => resolve(line));
}

function changedFiles(root, base) {
    const top = execFileSync('git', ['-C', root, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
    const names = execFileSync('git', ['-C', top, 'diff', '--name-only', `${base}...HEAD`, '--', '*.cs'], { encoding: 'utf8' });
    return names.split('\n').filter(Boolean).map(name => resolve(top, name));
}

function scope(chosen) {
    if (chosen.files) {
        return new Set(listedFiles(chosen.files));
    }
    if (chosen.branch) {
        return new Set(changedFiles(dirname(resolve(chosen.project ?? chosen.log)), chosen.branch));
    }
    return null;
}

function report(found) {
    const perRule = new Map();
    for (const { rule } of found) {
        perRule.set(rule, (perRule.get(rule) ?? 0) + 1);
    }
    for (const rule of [...perRule.keys()].sort()) {
        console.log(`${rule}  ${perRule.get(rule)}`);
    }
    console.log(`strict-count: ${found.length} finding(s) in ${new Set(found.map(one => one.file)).size} file(s)`);
}

const chosen = options(process.argv.slice(2));
if (!chosen.project && !chosen.log) {
    console.error('strict-count: give --project <sln or csproj> or --log <build log>');
    process.exit(2);
}

const log = chosen.log ? readFileSync(chosen.log, 'utf8') : buildLog(chosen.project);
const inScope = scope(chosen);
const found = findings(log).filter(one => inScope === null || inScope.has(one.file));
report(found);
process.exit(chosen.max !== undefined && found.length > Number(chosen.max) ? 1 : 0);
