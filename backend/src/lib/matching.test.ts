import {rankRepairers} from "./matching";
test("scores skill, service city, verification and availability transparently",()=>{
 const result=rankRepairers([{repairerId:"r1",skills:["Mixer grinder"],serviceCities:["Pune"],verified:true,available:true}],{category:"Mixer grinder",city:"Pune"});
 expect(result[0].score).toBe(90);
});
