// Bounds and elevation range of the processed Copernicus GLO-30 DEM, from
// gdalinfo on the UTM 45N (EPSG:32645) raster.
export const DEM_BOUNDS_UTM = {
  west: 450613.331,
  east: 529633.331,
  south: 3041827.049,
  north: 3130537.049,
};

export const ELEVATION_MIN = 530; // 530.26 m
export const ELEVATION_MAX = 8737; // 8736.52 m

export const WORLD_SCALE = 1000; // metres per world unit
export const VERTICAL_EXAGGERATION = 1.5;

export const TERRAIN_WIDTH = (DEM_BOUNDS_UTM.east - DEM_BOUNDS_UTM.west) / WORLD_SCALE;
export const TERRAIN_DEPTH = (DEM_BOUNDS_UTM.north - DEM_BOUNDS_UTM.south) / WORLD_SCALE;
