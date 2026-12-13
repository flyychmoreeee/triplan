export interface TripInfo {
  id: number | null;
  name: string;
  villaName: string;
  address: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface SaveTripInput {
  name: string;
  villaName: string;
  address: string;
  startDate: string;
  endDate: string;
}

export interface MemberItem {
  id: number;
  name: string;
  atMeetingPoint: boolean;
}

export interface UnitItem {
  id: number;
  name: string;
}

export interface GamePropItem {
  id: number;
  name: string;
  unitId: number;
  unitName: string;
}

export interface CategoryItem {
  id: number;
  name: string;
}

export interface MasterDataBundle {
  trip: TripInfo;
  members: MemberItem[];
  items: GamePropItem[];
  units: UnitItem[];
  fundCategories: CategoryItem[];
  expenseCategories: CategoryItem[];
}
