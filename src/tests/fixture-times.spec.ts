import { fieldLabel } from '../src/lib/fields';
import { test,expect } from '@playwright/test';
import { shiftFixtureTime } from '../src/lib/fixtureTimes';
import type { Fixture } from '../src/lib/storage';

const fixture:Fixture={id:'f',homeId:'a',awayId:'b',date:'2026-12-19',time:'23:45',stage:'League',group:'League',pitch:'Field 1',status:'Upcoming'};
test('time adjustments preserve match data and handle midnight and legacy dates',()=>{
  expect(shiftFixtureTime(fixture,30)).toEqual({...fixture,date:'2026-12-20',time:'00:15'});
  expect(shiftFixtureTime({...fixture,time:'00:15'},-30)).toEqual({...fixture,date:'2026-12-18',time:'23:45'});
  expect(shiftFixtureTime({...fixture,date:'19 Dec 2026',time:'11:00'},5).time).toBe('11:05');
  expect(shiftFixtureTime({...fixture,time:'11:00'},60).time).toBe('12:00');
  expect(()=>shiftFixtureTime({...fixture,date:'2026-02-30'},5)).toThrow();
  expect(()=>shiftFixtureTime(fixture,10)).toThrow();
});

test('old and new field names display consistently',()=>{
  for(const value of ['Field 1','Pitch 1','Field A','field a']) expect(fieldLabel(value)).toBe('Field A');
  for(const value of ['Field 2','Pitch 2','Field B','FIELD b']) expect(fieldLabel(value)).toBe('Field B');
  expect(fieldLabel('Training pitch')).toBe('Training pitch');
});
