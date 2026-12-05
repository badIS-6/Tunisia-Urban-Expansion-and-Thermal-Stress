var LST_START = '2014-01-01';
var LST_END = '2025-01-01';


var countries = ee.FeatureCollection('FAO/GAUL/2015/level0');
var tunisia = countries.filter(ee.Filter.eq('ADM0_NAME', 'Tunisia'));
var tunisiaGeometry = tunisia.geometry();
var governorates = ee.FeatureCollection('FAO/GAUL/2015/level1')
  .filter(ee.Filter.eq('ADM0_NAME', 'Tunisia'));

Map.setOptions('HYBRID');
Map.centerObject(tunisia, 6);

var ghslPath = 'JRC/GHSL/P2023A/GHS_BUILT_S/';
var years = [2000, 2005, 2010, 2015, 2020];
var builtImages = years.map(function(year) {
  return ee.Image(ghslPath + year)
    .select('built_surface')
    .clip(tunisiaGeometry)
    .rename('built_' + year);
});

var built2000 = builtImages[0];
var built2020 = builtImages[4];
var builtGain = built2020.subtract(built2000).max(0)
  .rename('built_gain_2000_2020_m2');
var urbanExpansionScore = builtGain.divide(10000).clamp(0, 1)
  .rename('urban_expansion_score');

var srtm = ee.Image('USGS/SRTMGL1_003')
  .select('elevation')
  .clip(tunisiaGeometry);
var slope = ee.Terrain.slope(srtm);
var waterProjection = ee.Projection('EPSG:32632').atScale(250);
var recurrentWater = ee.Image('JRC/GSW1_4/GlobalSurfaceWater')
  .select('occurrence')
  .clip(tunisiaGeometry.buffer(3000))
  .unmask(0)
  .reduceResolution({
    reducer: ee.Reducer.max(),
    maxPixels: 6000
  })
  .setDefaultProjection(waterProjection)
  .gt(50);
var waterDistance = recurrentWater
  .fastDistanceTransform(64, 'pixels', 'squared_euclidean')
  .sqrt()
  .multiply(250)
  .clip(tunisiaGeometry);

var lowElevationScore = srtm.multiply(-1).divide(100).add(1)
  .clamp(0, 1);
var flatTerrainScore = slope.multiply(-1).divide(10).add(1)
  .clamp(0, 1);
var waterProximityScore = waterDistance.multiply(-1).divide(2000).add(1)
  .clamp(0, 1);
var floodScreen = lowElevationScore.multiply(0.4)
  .add(flatTerrainScore.multiply(0.3))
  .add(waterProximityScore.multiply(0.3))
  .rename('terrain_water_susceptibility');

function prepareLandsatLST(image) {
  var qa = image.select('QA_PIXEL');
  var qaMask = qa.bitwiseAnd(63).eq(0);
  var saturationMask = image.select('QA_RADSAT').eq(0);
  var temperature = image.select('ST_B10')
    .multiply(0.00341802)
    .add(149.0)
    .subtract(273.15)
    .rename('surface_temperature_c');
  return temperature
    .updateMask(qaMask)
    .updateMask(saturationMask)
    .copyProperties(image, ['system:time_start']);
}

var landsat8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .filterBounds(tunisiaGeometry)
  .filterDate(LST_START, LST_END)
  .filter(ee.Filter.lt('CLOUD_COVER', 80))
  .filter(ee.Filter.calendarRange(6, 9, 'month'))
  .map(prepareLandsatLST);
var landsat9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2')
  .filterBounds(tunisiaGeometry)
  .filterDate(LST_START, LST_END)
  .filter(ee.Filter.lt('CLOUD_COVER', 80))
  .filter(ee.Filter.calendarRange(6, 9, 'month'))
  .map(prepareLandsatLST);
var landsatComposite = landsat8.merge(landsat9);
var summerLST = landsatComposite
  .median()
  .setDefaultProjection(ee.Projection('EPSG:32632').atScale(30))
  .clip(tunisiaGeometry)
  .rename('summer_median_lst_c');
var summerThermalStress = summerLST.subtract(25).divide(20)
  .clamp(0, 1)
  .rename('summer_thermal_stress');

var expansionVis = {
  min: 0,
  max: 1,
  palette: ['f7fbff', 'c6dbef', '6baed6', '2171b5', '08306b']
};
var temperatureVis = {
  min: 20,
  max: 50,
  palette: ['313695', '74add1', 'abd9e9', 'ffffbf', 'fdae61', 'f46d43', 'a50026']
};
var floodVis = {
  min: 0,
  max: 1,
  palette: ['ffffcc', 'fd8d3c', 'e31a1c', '800026']
};
var thermalStressVis = {
  min: 0,
  max: 1,
  palette: ['ffffcc', 'fed976', 'fd8d3c', 'e31a1c', '800026']
};

Map.addLayer(summerThermalStress, thermalStressVis, 'Summer thermal stress indicator', true);
Map.addLayer(urbanExpansionScore, expansionVis, 'Urban expansion, 2000-2020', false);
Map.addLayer(summerLST, temperatureVis, 'Summer land-surface temperature, 2014-2024', false);
Map.addLayer(floodScreen, floodVis, 'Terrain and water susceptibility screening', false);
Map.addLayer(governorates.style({color: 'ffffff', fillColor: '00000000', width: 1}), {}, 'Governorate boundaries', true);

var builtUpStats = ee.FeatureCollection(years.map(function(year) {
  var image = ee.Image(ghslPath + year).select('built_surface');
  var result = image.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: tunisiaGeometry.simplify(100),
    scale: 100,
    maxPixels: 1e8,
    tileScale: 8
  });
  return ee.Feature(null, {
    year: year,
    built_up_km2: ee.Number(result.get('built_surface')).divide(1e6)
  });
}));

print('National built-up surface by year (km²):', builtUpStats);
print('Landsat 8/9 summer scenes used:', landsat8.size().add(landsat9.size()));
print(ui.Chart.feature.byFeature(builtUpStats, 'year', ['built_up_km2'])
  .setChartType('LineChart')
  .setOptions({
    title: 'Change in built-up surface across Tunisia (2000-2020)',
    hAxis: {title: 'Year', format: '####'},
    vAxis: {title: 'Built-up surface (km²)'},
    lineWidth: 3,
    pointSize: 6,
    legend: {position: 'none'}
  }));

var legend = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 12px',
    backgroundColor: 'rgba(255,255,255,0.9)'
  }
});
legend.add(ui.Label('Summer thermal stress indicator', {
  fontWeight: 'bold',
  fontSize: '12px',
  margin: '0 0 6px 0'
}));
var legendColors = ['ffffcc', 'fed976', 'fd8d3c', 'e31a1c', '800026'];
var legendLabels = ['Low', '', 'Moderate', '', 'High'];
for (var i = 0; i < legendColors.length; i++) {
  legend.add(ui.Panel([
    ui.Label('', {backgroundColor: '#' + legendColors[i], padding: '7px', margin: '0 5px 4px 0'}),
    ui.Label(legendLabels[i], {fontSize: '10px', margin: '0 0 4px 0'})
  ], ui.Panel.Layout.Flow('horizontal')));
}
legend.add(ui.Label('Relative summer heat indicator; not a health or ecological risk model.', {
  fontSize: '10px',
  color: '555555',
  margin: '4px 0 0 0'
}));
Map.add(legend);
