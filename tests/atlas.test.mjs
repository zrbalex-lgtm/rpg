import test from "node:test";
import assert from "node:assert/strict";
import { milestones, branchTitle, openTasks } from "../src/atlas.js";
import { setLanguage } from "../src/i18n.js";
test("branch previews obey the current level, horizon and configured cap",()=>{
  assert.deepEqual(milestones(8,100),[["D",8],["C",11],["B",21],["A",36]]);
  assert.deepEqual(milestones(8,10),[["D",8]]);
  assert.deepEqual(milestones(100,100),[["Monarch",100]]);
});
test("language subjects have different paths in each UI language",()=>{
  for(const l of ["ru","de","en"]){
    setLanguage(l);
    for(const rank of ["E","D","C","B","A","S","S+","Monarch"]){
      const titles=["german","english","russian","french"].map(id=>branchTitle({id},rank));
      assert.equal(new Set(titles).size,4);
    }
    assert.equal(branchTitle({id:"custom",names:{ru:"Шахматы"}},"D"),"Шахматы · D");
  }
});
test("open task count skips fully accepted and pending tasks",()=>{
  const state={tasks:[
    {skill_id:"math",accepted_x:0,y:8},
    {skill_id:"math",accepted_x:6,y:8},
    {skill_id:"math",accepted_x:8,y:8},
    {skill_id:"math",accepted_x:0,y:8,latest:{status:"pending"}},
    {skill_id:"math",accepted_x:0,y:8,latest:{status:"returned"}},
    {skill_id:"german",accepted_x:0,y:5},
  ]};
  assert.equal(openTasks(state,"math"),3);
  assert.equal(openTasks(state,"german"),1);
  assert.equal(openTasks(state,"english"),0);
});
