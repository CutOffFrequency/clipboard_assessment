type Shift = {
  id: number;
  workplaceId: number
};

type Links = { next?: string };

type ShiftsResponse = {
  data: Shift[];
  links: Links
};

type Workplace = {
  id: number;
  name: string;
};

// Fetches all paginated shift results
async function fetchAllShifts(): Promise<Shift[]> {
  let allShifts: Shift[] = [];
  let nextUrl: string | null = 'http://localhost:3000/shifts';
  while (nextUrl) {
    const res: Response = await fetch(nextUrl);
    const json: ShiftsResponse = await res.json();
    allShifts = allShifts.concat(json.data);
    nextUrl = json.links?.next || null;
  }
  return allShifts;
}

// Groups shifts by workplaceId and counts them
function groupShiftsByWorkplace(shifts: Shift[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const shift of shifts) {
    counts.set(shift.workplaceId, (counts.get(shift.workplaceId) || 0) + 1);
  }
  return counts;
}

// Sorts workplaces by shift count and returns top 3 IDs
function getTopWorkplaceIds(counts: Map<number, number>): number[] {
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => id);
}

async function fetchWorkplace(id: number): Promise<Workplace> {
  const res: Response = await fetch(`http://localhost:3000/workplaces/${id}`);
  const json = await res.json();
  return json.data;
}

async function main() {
  const shifts = await fetchAllShifts();
  const counts = groupShiftsByWorkplace(shifts);
  const topIds = getTopWorkplaceIds(counts);

  const results = [];
  for (const id of topIds) {
    const workplace = await fetchWorkplace(id);
    results.push({
      name: workplace.name,
      shifts: counts.get(id) ?? 0,
    });
  }

  console.log(results);
}

main().catch(console.error);