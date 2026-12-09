import { areaById, areaFrame } from '../areas';
import { walls, type Building } from '../buildings';
import { registerBlockers, type Aabb } from '../layout';
import { benchPair, frameSeats, registerSeats } from '../seats';

/**
 * Bright Future Career Centre layout in the area's local frame (world/areas.ts areaFrame): x across the yard
 * (-28 … 28), z from the front fence (0) into the yard (-23.5). South bank, between the two footbridges.
 *
 *   front (z 0 … -8): path to the door, a job board facing the road, benches and trees
 *   building (z -8 … -21): lobby with the career desk (west), IT office behind a glass wall (east)
 * Furniture: office_kit (assets-src/lpm/recipes/office_kit.py).
 */
export const AREA = areaById('career');
export const FRAME = areaFrame(AREA);

export const OFFICE: Building = { area: 'career', x0: -20, x1: 20, z0: -21, z1: -8, doorX: 0, doorW: 3.2, wall: '#f4f6f8', roof: '#3f51b5', floor: '#e3e7ee' };
/** Career desk (SM_OF_Reception, 3.0 x 0.8); the advisor stands behind it, visitors in front. */
export const RECEPTION = { x: -9, z: -14 };
export const RECEPTION_BOX: Aabb = { minX: RECEPTION.x - 1.55, maxX: RECEPTION.x + 1.55, minZ: RECEPTION.z - 0.45, maxZ: RECEPTION.z + 0.45 };
export const ADVISOR = { x: RECEPTION.x, z: RECEPTION.z - 1.1 };
/** Where you stand to use the desk. */
export const DESK_SPOT = { x: RECEPTION.x, z: RECEPTION.z + 1.3 };
/** Glass wall between the lobby and the IT office (open towards the front). */
export const GLASS_X = 2;
export const GLASS_Z: [number, number] = [OFFICE.z0, -11.5];
/** IT workstations (SM_OF_Desk 1.6 x 0.8; you sit on the +z side, facing the screens at -z). */
export const DESKS = [6, 9.2, 12.4].flatMap((x) => [
  { x, z: -13.6 },
  { x, z: -17.8 },
]);
/** The workstation you use for the IT games. */
export const WORK_SPOT = { x: DESKS[0]!.x, z: DESKS[0]!.z + 1.3 };
/** Server racks (SM_OF_Rack 0.7 x 0.8) against the back wall, east corner. */
export const RACKS = [16.4, 17.2, 18.0, 18.8].map((x) => ({ x, z: OFFICE.z0 + 0.6 }));
export const WHITEBOARD = { x: 9.2, z: OFFICE.z0 + 0.15 };
export const TECHLEAD = { x: 16, z: -15.2 };
/** Waiting chairs in the lobby (facing +x, towards the desk side). */
export const WAIT_CHAIRS = [-12.2, -13.2, -14.2].map((z) => ({ x: -18.6, z }));
/** Job boards: one by the path (facing the road), one inside on the lobby's back wall. */
export const BOARD_OUT = { x: -6.5, z: -3.6 };
export const BOARD_IN = { x: -14, z: OFFICE.z0 + 0.5 };
export const PLANTS: [number, number][] = [
  [-19.2, -9],
  [19.2, -9],
  [3, -20.3],
  [-19.2, -20.3],
  [2.8, -11],
];
export const GARDEN_BENCHES = [
  { x: 9, z: -3 },
  { x: 15, z: -3 },
];
export const GARDEN_TREES: [number, number][] = [
  [-24.5, -3],
  [-24.5, -11],
  [-24.5, -19],
  [24.5, -3],
  [24.5, -11],
  [24.5, -19],
  [-15, -5.5],
  [20, -6],
];

export const LOCAL_BLOCKERS: Aabb[] = [
  ...walls(OFFICE),
  RECEPTION_BOX,
  { minX: GLASS_X - 0.08, maxX: GLASS_X + 0.08, minZ: GLASS_Z[0], maxZ: GLASS_Z[1] },
  ...DESKS.map((d) => ({ minX: d.x - 0.82, maxX: d.x + 0.82, minZ: d.z - 0.42, maxZ: d.z + 0.42 })),
  { minX: RACKS[0]!.x - 0.4, maxX: RACKS[RACKS.length - 1]!.x + 0.4, minZ: OFFICE.z0, maxZ: RACKS[0]!.z + 0.42 },
  { minX: BOARD_OUT.x - 1.25, maxX: BOARD_OUT.x + 1.25, minZ: BOARD_OUT.z - 0.25, maxZ: BOARD_OUT.z + 0.25 },
  { minX: BOARD_IN.x - 1.25, maxX: BOARD_IN.x + 1.25, minZ: OFFICE.z0, maxZ: BOARD_IN.z + 0.25 },
  ...PLANTS.map(([x, z]) => ({ minX: x - 0.28, maxX: x + 0.28, minZ: z - 0.28, maxZ: z + 0.28 })),
  ...GARDEN_BENCHES.map((b) => ({ minX: b.x - 1, maxX: b.x + 1, minZ: b.z - 0.3, maxZ: b.z + 0.3 })),
  ...GARDEN_TREES.map(([x, z]) => ({ minX: x - 0.3, maxX: x + 0.3, minZ: z - 0.3, maxZ: z + 0.3 })),
];

registerBlockers(LOCAL_BLOCKERS.map(FRAME.rect));

// seats: the IT chairs (facing the screens, -z = π), the waiting chairs (facing +x) and the garden benches
registerSeats(
  frameSeats(FRAME, [
    ...DESKS.slice(1).map((d): [number, number, number] => [d.x, d.z + 0.75, Math.PI]),
    ...WAIT_CHAIRS.map((c): [number, number, number] => [c.x, c.z, Math.PI / 2]),
    ...GARDEN_BENCHES.flatMap((b) => benchPair(b.x, b.z, 0)),
  ]),
);
