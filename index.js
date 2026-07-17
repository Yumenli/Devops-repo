#!/usr/bin/env node
'use strict';

/**
 * sample-records report generator
 *
 * Reads a JSON file containing service health/deployment records and prints
 * a human-readable summary to stdout.
 *
 * Usage:
 *   node index.js <path-to-records.json>
 *
 * Example:
 *   node index.js data/sample-records.json
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_FIELDS = ['id', 'service', 'environment', 'status'];

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = argv.slice(2);
  if (args.length === 0) {
    fail('missing input file.\nUsage: node index.js <path-to-records.json>');
  }
  return args[0];
}

function loadRecords(filePath) {
  const resolved = path.resolve(filePath);

  let raw;
  try {
    raw = fs.readFileSync(resolved, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      fail(`file not found: ${filePath}`);
    }
    fail(`could not read ${filePath}: ${err.message}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    fail(`invalid JSON in ${filePath}: ${err.message}`);
  }

  // Accept either a bare array or an object with a `records` array.
  const records = Array.isArray(parsed) ? parsed : parsed.records;
  if (!Array.isArray(records)) {
    fail(`expected an array of records (or a "records" array) in ${filePath}`);
  }

  return records;
}

function validateRecords(records) {
  const problems = [];
  records.forEach((record, index) => {
    if (record === null || typeof record !== 'object') {
      problems.push(`record #${index + 1} is not an object`);
      return;
    }
    const missing = REQUIRED_FIELDS.filter((field) => record[field] === undefined);
    if (missing.length > 0) {
      const label = record.id || `#${index + 1}`;
      problems.push(`record ${label} is missing: ${missing.join(', ')}`);
    }
  });
  return problems;
}

function countBy(records, key) {
  return records.reduce((acc, record) => {
    const value = record[key] === undefined ? 'unknown' : record[key];
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

function average(records, key) {
  const values = records
    .map((record) => record[key])
    .filter((value) => typeof value === 'number' && !Number.isNaN(value));
  if (values.length === 0) {
    return null;
  }
  const sum = values.reduce((total, value) => total + value, 0);
  return sum / values.length;
}

function formatCounts(counts) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([value, count]) => `    ${value}: ${count}`)
    .join('\n');
}

function report(records) {
  const lines = [];
  lines.push('Sample Records Report');
  lines.push('='.repeat(40));
  lines.push(`Total records: ${records.length}`);
  lines.push('');

  lines.push('By status:');
  lines.push(formatCounts(countBy(records, 'status')));
  lines.push('');

  lines.push('By environment:');
  lines.push(formatCounts(countBy(records, 'environment')));
  lines.push('');

  lines.push('By region:');
  lines.push(formatCounts(countBy(records, 'region')));
  lines.push('');

  const avgCpu = average(records, 'cpuPercent');
  const avgMem = average(records, 'memoryPercent');
  lines.push('Resource usage (average):');
  lines.push(`    CPU: ${avgCpu === null ? 'n/a' : avgCpu.toFixed(1) + '%'}`);
  lines.push(`    Memory: ${avgMem === null ? 'n/a' : avgMem.toFixed(1) + '%'}`);
  lines.push('');

  const unhealthy = records.filter(
    (record) => record.status && record.status !== 'healthy'
  );
  lines.push(`Needs attention (${unhealthy.length}):`);
  if (unhealthy.length === 0) {
    lines.push('    none — all services healthy');
  } else {
    unhealthy.forEach((record) => {
      lines.push(
        `    [${record.status}] ${record.service} ` +
          `(${record.environment}) — ${record.id}`
      );
    });
  }

  return lines.join('\n');
}

function main() {
  const filePath = parseArgs(process.argv);
  const records = loadRecords(filePath);

  const problems = validateRecords(records);
  if (problems.length > 0) {
    console.error('Validation failed:');
    problems.forEach((problem) => console.error(`  - ${problem}`));
    process.exit(1);
  }

  console.log(report(records));
}

main();
