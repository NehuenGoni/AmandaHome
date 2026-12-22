import { PROVINCES } from "@amanda/shared";
import { sortAlphabetically } from "./sortOptions";

/** Provincias en orden alfabético, para mostrar en dropdowns. */
export const SORTED_PROVINCES = sortAlphabetically(PROVINCES, (province) => province.name);
