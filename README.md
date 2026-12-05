# Tunisia Urban Expansion and Thermal Stress11

Cloud-based project that examines the relationship between **urban growth** and **environmental conditions** across Tunisia. It combines historical built-up surface data, Landsat summer land-surface temperature, elevation, slope and historical surface-water occurrence.

This is a national-scale screening. It answers 3 questions:

- How has the built-up surface of Tunisia changed between 2000 and 2020?
- Where are relatively high summer land-surface temperatures observed?
- Where do low elevation, gentle terrain and proximity to recurrent surface water coincide?

The analysis does not produce a single composite environmental-risk score. Each indicator is kept as a separate map layer to avoid implying that different environmental processes can be represented reliably by one unvalidated index.

## Study Area

The region of interest is **Tunisia**. 

Tunisia’s urban areas are increasingly important locations for monitoring land-use change and environmental pressure. Around **71% of the national population lives in urban areas**, with urbanisation continuing at approximately **1.5% per year**. This growth increases the need to monitor the expansion of built-up surfaces and understand how it interacts with local conditions.

- **Urban concentration:** Tunisia’s urban population increased from approximately 1.6 million in 1956 to 8.4 million in 2020.

- **Climate-related losses:** Floods account for approximately **60% of disaster-related economic losses** in Tunisia and have affected more than **560,000 people**.

- **Coastal economic concentration:** Around **70% of Tunisia’s economic activities** are concentrated in coastal areas.
  
- **Water scarcity:** Renewable freshwater availability was estimated at approximately **395 m³ per person in 2021**.

- **Population scale:** Tunisia had approximately **12.35 million inhabitants in 2025**, providing a substantial national context for analysing urban development.

## Data Sources


| Dataset | Earth Engine ID | Role |
| --- | --- | --- |
| GHSL Global Built-up Surface P2023A | `JRC/GHSL/P2023A/GHS_BUILT_S` | Built-up surface for 2000, 2005, 2010, 2015 and 2020 |
| Landsat 8 Collection 2 Level 2 | `LANDSAT/LC08/C02/T1_L2` | Summer land-surface temperature observations |
| Landsat 9 Collection 2 Level 2 | `LANDSAT/LC09/C02/T1_L2` | Additional summer land-surface temperature observations |
| SRTM Digital Elevation Model | `USGS/SRTMGL1_003` | Elevation and slope derivation |
| JRC Global Surface Water v1.4 | `JRC/GSW1_4/GlobalSurfaceWater` | Historical surface-water occurrence |
| FAO GAUL 2015 – Level 0 | `FAO/GAUL/2015/level0` | Tunisia national boundary |
| FAO GAUL 2015 – Level 1 | `FAO/GAUL/2015/level1` | Governorate boundaries |

## Environment

All code and visualizations can be accessed through: https://code.earthengine.google.com/6a5da94a7fde62d2cac7fc5e3d829d6b

## Workflow and Layers

### **1. Built-up Surface Change**

The Global Human Settlement Layer (GHSL) built-up surface collection is used to estimate changes in built-up land across Tunisia for five reference years: 2000, 2005, 2010, 2015 and 2020. Built-up surface values are aggregated within the national boundary and converted from square metres to square kilometres.

A single line graph illustrates the evolution of total built-up surface across the five epochs, providing an overview of national urban development.

<img width="401" height="251" alt="image" src="https://github.com/user-attachments/assets/899c31d2-535a-455f-a3c1-c3b41fc1e4e7" />

A separate urban-expansion layer is calculated from the positive difference between the 2000 and 2020 built-up surface datasets. Negative differences are excluded to highlight locations where built-up surface increased during the study period.

<img width="416" height="621" alt="image" src="https://github.com/user-attachments/assets/0e0b7ba0-1362-4d03-b151-4b226309f653" />

The urban-expansion calculation is:

`Expansion}=max(0,Builtup2020 - Builtup2000)`

With: 
- **Dark color:** Little or no increase in built-up surface.
- **Intermediate color:** Moderate increase.
- **Bright color:** Greater increase in built-up surface.

### **2. Summer Land-Surface Temperature**

Landsat 8 and Landsat 9 Collection 2 Level 2 imagery is used to estimate summer land-surface temperature across Tunisia from 2014 to 2024. Images are filtered to June–September, and cloud, cloud-shadow, snow and saturated pixels are masked using the quality bands.

The surface temperature band is converted to degrees Celsius using the dataset scale factor and offset. Valid observations are then combined into a median summer composite.

The resulting map represents median summer land-surface temperature rather than near-surface air temperature. It allows spatial comparison of surface heating patterns but should not be interpreted directly as a measurement of human heat exposure or atmospheric temperature.

<img width="416" height="621" alt="image" src="https://github.com/user-attachments/assets/f5968b1d-137c-4731-82e8-13ed9ba6a483" />

### **3. Summer Thermal Stress Indicator**

<img width="712" height="658" alt="image" src="https://github.com/user-attachments/assets/d7bf8ffe-a52b-42af-97b1-7a02c2381758" />

A normalized thermal indicator is derived directly from the summer median land-surface temperature using the following formula:

```
thermal_indicator = clamp((LST - 25) / 20, 0, 1)
```

The resulting values range from 0 to 1. Temperatures at or below 25°C receive a value of 0, while temperatures at or above 45°C receive a value of 1. Intermediate temperatures are scaled linearly.

### **4. Terrain and Recurrent-Water Screening**

The SRTM Digital Elevation Model is used to derive elevation and terrain slope. These variables are combined with the JRC Global Surface Water occurrence dataset to identify areas characterized by relatively low elevation, flatter terrain and proximity to recurrent surface water.

The screening indicator combines three components:

| Component                            | Weight | Interpretation                                         |
| ------------------------------------ | ------ | ------------------------------------------------------ |
| Low elevation                        | 40%    | Relatively lower terrain receives a higher score       |
| Flat terrain                         | 30%    | Lower slope receives a higher score                    |
| Proximity to recurrent surface water | 30%    | Areas closer to recurrent water receive a higher score |

The resulting layer provides a preliminary indication of terrain and water-related conditions that may contribute to environmental susceptibility.

## **Interpretation and Implications**

### **1. Spatial Interpretation**
- **Northern Tunisia:** Shows a more heterogeneous thermal pattern, with areas displaying low, moderate and high indicator values. Coastal and northwestern areas contain some of the lighter-colored zones, indicating relatively lower summer surface temperatures.
- **Central Tunisia:** Displays predominantly high indicator values, suggesting widespread elevated summer land-surface temperatures.
- **Southern Tunisia:** Shows consistently high indicator values across much of the region, with extensive dark-red areas indicating relatively elevated surface temperatures.

The contrast between northern and southern Tunisia highlights the influence of regional climatic and geographical conditions on summer surface heating.

### **2. Environmental Implications**

The spatial distribution has several implications for environmental assessment and territorial planning:

1\. **Regional thermal differences:** The contrast between northern and southern Tunisia demonstrates the importance of considering regional climatic conditions when assessing summer surface heating.

2\. **Urban and land-use planning:** Areas with elevated surface temperatures can be investigated further to identify relationships between built-up surfaces, land cover and surface heating.

3\. **Agricultural monitoring:** Persistent high summer surface temperatures may indicate areas where agricultural land is exposed to substantial thermal conditions. Additional soil moisture, vegetation and crop data would be needed to assess actual agricultural stress.

4\. **Environmental monitoring priorities:** The northern areas with lower indicator values and the extensive high-value zones elsewhere provide a basis for selecting locations for more detailed spatial investigation.

5\. **Climate adaptation:** The results can support preliminary identification of areas where further investigation of urban cooling, land management and adaptation measures may be relevant.
