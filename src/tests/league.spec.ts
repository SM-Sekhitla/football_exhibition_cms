import { test,expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { signIn,proof,writeResource } from './helpers';

const names=['Boca Legends','Mandem','Shoe Shine & Piano','New Castle FC','Clueless','Morabaraba FC','Choko Choko'];
test('league setup publishes schedule, standings and top-four knockout progression',async({page})=>{
  test.setTimeout(120000);
  // Keep this workflow independent of external font availability.
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
  await signIn(page);
  const csrf=(await page.context().cookies()).find(c=>c.name==='best5_csrf')!.value;
  const headers={'X-CSRF-Token':csrf};
  const logo={name:'team.png',type:'image/png',data:'data:image/png;base64,'+readFileSync('public/assets/images/logo/smt_logo.png').toString('base64')};
  for(const name of names){
    const response=await page.request.post('/api/v1/registrations/team',{data:{teamName:name,captain:'Captain',email:'captain@example.com',phone:'+27712345678',city:'Polokwane',players:['One','Two','Three','Four','Five'],prerequisitesAccepted:true,logo,proofOfPayment:{name:proof.name,type:proof.mimeType,data:'data:application/pdf;base64,'+proof.buffer.toString('base64')}}});
    expect(response.status(),await response.text()).toBe(201);
    const id=(await response.json()).id;
    const approved=await page.request.patch(`/api/v1/admin/registrations/team/${id}`,{headers,data:{status:'Approved',paymentStatus:'Verified',reviewNote:''}});
    expect(approved.ok(),await approved.text()).toBeTruthy();
  }
  await page.goto('/admin/fixtures');
  await expect(page.getByRole('button',{name:'Create league schedule'})).toBeEnabled();
  await page.getByRole('button',{name:'Create league schedule'}).click();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('heading',{name:'League qualification'})).toBeVisible();
  await expect(page.locator('article')).toHaveCount(24);
  await page.goto('/tournament');
  await expect(page.getByRole('heading',{name:'League centre'})).toBeVisible();
  await page.getByRole('button',{name:'Knockout',exact:true}).click();
  await expect(page.getByText('1st place',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Standings',exact:true}).click();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('table').locator('tbody tr')).toHaveCount(7);
  const snapshot=await (await page.request.get('/api/v1/admin/bootstrap')).json();
  const ids=snapshot.data.teams.map((t:{id:string})=>t.id);
  const fixtures=snapshot.data.fixtures.map((f:{stage:string;homeId:string;awayId:string})=>f.stage==='League'?{...f,status:'Full Time',homeScore:7-ids.indexOf(f.homeId),awayScore:7-ids.indexOf(f.awayId)}:f);
  await writeResource(page,'fixtures',fixtures);
  await page.goto('/admin/fixtures');
  await page.getByRole('button',{name:'Assign top four to semi-finals'}).click();
  await expect(page.getByRole('button',{name:'Assign top four to semi-finals'})).toBeDisabled();
  const assigned=await (await page.request.get('/api/v1/admin/bootstrap')).json();
  const semis=assigned.data.fixtures.filter((f:{stage:string})=>f.stage==='Semi Final');
  expect(semis.map((f:{homeId:string;awayId:string})=>[f.homeId,f.awayId])).toEqual([[ids[0],ids[3]],[ids[1],ids[2]]]);
  const semifinal=page.locator('article').filter({hasText:'Semi Final'}).first();
  await semifinal.getByRole('button',{name:'Edit match'}).click();
  await page.getByLabel('Status',{exact:true}).selectOption('Full Time');
  await page.getByLabel('Home score').fill('1');
  await page.getByLabel('Away score').fill('1');
  await page.getByLabel('Knockout tiebreak winner').selectOption(ids[3]);
  await page.getByRole('button',{name:'Save match',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Match editor',exact:true})).toHaveCount(0);
  await page.goto('/tournament');
  await page.getByRole('button',{name:'Standings',exact:true}).click();
  await expect(page.getByRole('table').locator('tbody tr').first()).toContainText('Boca Legends');
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
