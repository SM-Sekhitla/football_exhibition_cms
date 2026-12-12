import type { Fixture } from './storage';

/** Shift local match date/time as calendar values, without browser timezone conversions. */
export function shiftFixtureTime(fixture: Fixture, minutes: number): Fixture {
  if (![5,30,60,-5,-30,-60].includes(minutes)) throw new Error('Choose 5 minutes, 30 minutes or 1 hour.');
  let day = fixture.date.slice(0,10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    const match = fixture.date.match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/);
    const month = match ? ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(match[2].toLowerCase()) : -1;
    if (!match || month<0) throw new Error('This match has an invalid date. Edit it before adjusting times.');
    day = `${match[3]}-${String(month+1).padStart(2,'0')}-${match[1].padStart(2,'0')}`;
  }
  const stamp = new Date(`${day}T${fixture.time}:00Z`);
  if (!Number.isFinite(stamp.getTime()) || stamp.toISOString().slice(0,10)!==day) throw new Error('This match has an invalid kick-off. Edit it first.');
  stamp.setUTCMinutes(stamp.getUTCMinutes()+minutes);
  const value = stamp.toISOString();
  return {...fixture,date:value.slice(0,10),time:value.slice(11,16)};
}
