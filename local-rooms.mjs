// Ephemeral SQL for local room testing. No provider or account credentials.
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
const db=new DatabaseSync(':memory:');
for(const name of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()){
  db.exec(fs.readFileSync('drizzle/'+name,'utf8'));
}
export const DB={
  prepare(sql){
    const stmt=db.prepare(sql);
    const bind=(...args)=>({
      bind,
      first:()=>stmt.get(...args)??null,
      all:()=>({results:stmt.all(...args)}),
      run:()=>{
        const {changes,lastInsertRowid}=stmt.run(...args);
        return {success:true,meta:{changes,last_row_id:lastInsertRowid}};
      }
    });
    return bind();
  },
  batch(statements){
    db.exec('BEGIN');
    try{
      const result=statements.map(stmt=>stmt.run());
      db.exec('COMMIT');
      return result;
    }catch(error){db.exec('ROLLBACK');throw error;}
  }
};
