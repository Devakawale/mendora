export interface MatchCandidate{repairerId:string;skills:string[];serviceCities:string[];verified:boolean;available:boolean;minPrice?:number;maxPrice?:number;ratingCount?:number;averageRating?:number;}
export interface MatchInput{category:string;city:string;budget?:number;}
export function scoreRepairer(c:MatchCandidate,r:MatchInput){
 const skill=c.skills.some(s=>s.toLowerCase().includes(r.category.toLowerCase())||r.category.toLowerCase().includes(s.toLowerCase()))?40:0;
 const location=c.serviceCities.some(x=>x.toLowerCase()===r.city.toLowerCase())?25:0;
 const verification=c.verified?15:0, availability=c.available?10:0;
 const price=r.budget&&c.minPrice!==undefined&&c.maxPrice!==undefined&&r.budget>=c.minPrice&&r.budget<=c.maxPrice?10:0;
 return {repairerId:c.repairerId,score:skill+location+verification+availability+price,components:{skill,location,verification,availability,price}};
}
export function rankRepairers(candidates:MatchCandidate[],request:MatchInput){return candidates.map(c=>scoreRepairer(c,request)).sort((a,b)=>b.score-a.score);}
