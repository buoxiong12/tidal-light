'use strict';
const fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const lines=fs.readFileSync(path.join(root,'SHA256SUMS.txt'),'utf8').trim().split(/\r?\n/);
const seen=new Set();
for(const line of lines){
 const row=/^([0-9a-f]{64})  (.+)$/.exec(line);assert(row,'清单格式有误');
 const f=path.resolve(root,row[2]);
 assert(f.startsWith(root+path.sep)&&!seen.has(f),'清单路径错误');
 seen.add(f);
 const hex=crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 assert.equal(hex,row[1],'文件内容不一致 '+row[2])
}
console.log('PASS manifest',seen.size);
