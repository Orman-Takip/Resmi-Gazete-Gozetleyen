const fs = require("fs");
const path = require("path");
const proj4 = require("proj4");

const inputFolder = "./input";
const outputFolder = "./output";

// Ensure output folder exists
if (!fs.existsSync(outputFolder)) {
  fs.mkdirSync(outputFolder);
}

// EPSG definitions for Turkey
const epsgDefinitions = {
  // ITRF96 / Turkey zones (TM)
  7931: "+proj=tmerc +lat_0=0 +lon_0=27 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +datum=ITRF96 +units=m +no_defs +type=crs",
  7932: "+proj=tmerc +lat_0=0 +lon_0=30 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +datum=ITRF96 +units=m +no_defs +type=crs",
  7933: "+proj=tmerc +lat_0=0 +lon_0=33 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +datum=ITRF96 +units=m +no_defs +type=crs",
  7934: "+proj=tmerc +lat_0=0 +lon_0=36 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +datum=ITRF96 +units=m +no_defs +type=crs",
  7935: "+proj=tmerc +lat_0=0 +lon_0=39 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +datum=ITRF96 +units=m +no_defs +type=crs",
  7936: "+proj=tmerc +lat_0=0 +lon_0=42 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +datum=ITRF96 +units=m +no_defs +type=crs",
  7937: "+proj=tmerc +lat_0=0 +lon_0=45 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +datum=ITRF96 +units=m +no_defs +type=crs",

  // ED50 / Turkey zones (TM)
  2319: "+proj=tmerc +lat_0=0 +lon_0=27 +k=1 +x_0=500000 +y_0=0 +ellps=intl +towgs84=-87,-98,-121,0,0,0,0 +units=m +no_defs +type=crs",
  2320: "+proj=tmerc +lat_0=0 +lon_0=30 +k=1 +x_0=500000 +y_0=0 +ellps=intl +towgs84=-87,-98,-121,0,0,0,0 +units=m +no_defs +type=crs",
  2321: "+proj=tmerc +lat_0=0 +lon_0=33 +k=1 +x_0=500000 +y_0=0 +ellps=intl +towgs84=-87,-98,-121,0,0,0,0 +units=m +no_defs +type=crs",
  2322: "+proj=tmerc +lat_0=0 +lon_0=36 +k=1 +x_0=500000 +y_0=0 +ellps=intl +towgs84=-87,-98,-121,0,0,0,0 +units=m +no_defs +type=crs",
  2323: "+proj=tmerc +lat_0=0 +lon_0=39 +k=1 +x_0=500000 +y_0=0 +ellps=intl +towgs84=-87,-98,-121,0,0,0,0 +units=m +no_defs +type=crs",
  2324: "+proj=tmerc +lat_0=0 +lon_0=42 +k=1 +x_0=500000 +y_0=0 +ellps=intl +towgs84=-87,-98,-121,0,0,0,0 +units=m +no_defs +type=crs",
  2325: "+proj=tmerc +lat_0=0 +lon_0=45 +k=1 +x_0=500000 +y_0=0 +ellps=intl +towgs84=-87,-98,-121,0,0,0,0 +units=m +no_defs +type=crs",

  // WGS84 (EPSG:4326)
  4326: "+proj=longlat +datum=WGS84 +no_defs",
};

// Create a mapping between DOM values and EPSG codes
const domToEpsg = {
  // ITRF96
  27: { ITRF: "7931", ED50: "2319" },
  30: { ITRF: "7932", ED50: "2320" },
  33: { ITRF: "7933", ED50: "2321" },
  36: { ITRF: "7934", ED50: "2322" },
  39: { ITRF: "7935", ED50: "2323" },
  42: { ITRF: "7936", ED50: "2324" },
  45: { ITRF: "7937", ED50: "2325" },
};

// Function to extract DOM value from projection string
function extractDOM(projectionString) {
  if (!projectionString) return null;

  // Try to match using regex first
  const match = projectionString.match(/D\.?O\.?M\.?[:\s]*(\d+)/i);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }

  // If regex fails, try to get the last two numeric characters
  const numericChars = projectionString.replace(/[^\d]/g, "");
  if (numericChars.length >= 2) {
    const lastTwoDigits = numericChars.substr(-2);
    // Check if the last two digits form a valid DOM value (27, 30, 33, 36, 39, 42, 45)
    const validDOMs = ["27", "30", "33", "36", "39", "42", "45"];
    if (validDOMs.includes(lastTwoDigits)) {
      return parseInt(lastTwoDigits, 10);
    }
  }

  console.warn(`Could not extract DOM value from: "${projectionString}"`);
  return null;
}

// Function to determine datum type from properties
function determineDatum(properties) {
  const datumField =
    properties.orijinal_datum || properties.original_datum || "";

  const datumString = datumField.toUpperCase();

  if (
    datumString.includes("ED-50") ||
    datumString.includes("ED 50") ||
    datumString.includes("ED50")
  ) {
    return "ED50";
  } else if (datumString.includes("ITRF") || datumString.includes("ITRF96")) {
    return "ITRF";
  }

  // Default to ITRF if unclear
  console.warn(
    `Could not clearly determine datum from: "${datumField}", defaulting to ITRF`,
  );
  return "ITRF";
}

// Transform a single point using proj4
function transformPoint(point, fromEPSG) {
  if (!epsgDefinitions[fromEPSG]) {
    throw new Error(`EPSG:${fromEPSG} definition not found`);
  }

  const transformer = proj4(epsgDefinitions[fromEPSG], epsgDefinitions["4326"]);
  // Note: proj4 expects [x, y] but our GeoJSON has [y, x]
  // So we swap before and after transformation
  const result = transformer.forward([point[0], point[1]]);
  return [result[0], result[1]];
}

// Process a GeoJSON file
async function processGeoJsonFile(filePath) {
  const fileContent = fs.readFileSync(filePath, "utf8");
  const geoJson = JSON.parse(fileContent);
  // Filter out features with null geometry
  const originalFeaturesCount = geoJson.features.length;
  geoJson.features = geoJson.features.filter(
    (feature) => feature.geometry !== null,
  );
  const filteredCount = originalFeaturesCount - geoJson.features.length;
  if (filteredCount > 0) {
    console.log(`Filtered out ${filteredCount} features with null geometry`);
  }
  const startPoints = []; // Array to collect all start points

  for (let i = 0; i < geoJson.features.length; i++) {
    const feature = geoJson.features[i];
    const properties = feature.properties;

    // Get projection information
    const projectionField =
      properties.orijinal_projeksiyon || properties.original_projection || "";

    // Extract DOM value
    const dom = extractDOM(projectionField);
    //const dom = properties.final_projection;
    if (!dom) {
      console.warn(
        `Feature ${i}: Could not extract DOM value from projection: "${projectionField}", skipping`,
      );
      continue;
    }

    // Determine datum type
    const datumType = determineDatum(properties);

    // Get the appropriate EPSG code
    let fromEPSG;
    if (domToEpsg[dom] && domToEpsg[dom][datumType]) {
      fromEPSG = domToEpsg[dom][datumType];
    } else {
      console.warn(
        `Feature ${i}: No valid EPSG code found for DOM ${dom} and datum ${datumType}, skipping`,
      );
      continue;
    }

    console.log(
      `Converting feature ${i} using ${datumType} with DOM ${dom} (EPSG:${fromEPSG})`,
    );

    if (feature.geometry.type === "Polygon") {
      // Process each ring of the polygon
      for (let j = 0; j < feature.geometry.coordinates.length; j++) {
        const ring = feature.geometry.coordinates[j];
        const transformedRing = [];

        // Transform each point in the ring
        for (let k = 0; k < ring.length; k++) {
          const point = ring[k];
          try {
            const transformedPoint = transformPoint(point, fromEPSG);
            transformedRing.push(transformedPoint);
          } catch (error) {
            console.error(
              `Error transforming point [${point}]: ${error.message}`,
            );
            transformedRing.push(point); // Keep original point to maintain structure
          }

          // Add progress indicator for large polygons
          if (ring.length > 20 && k % 10 === 0) {
            console.log(`  Progress: ${k}/${ring.length} points`);
          }
        }

        // Replace the original ring with the transformed one
        feature.geometry.coordinates[j] = transformedRing;

        // Add the start point as a separate point feature
        if (transformedRing.length > 0) {
          const startPoint = transformedRing[0];
          startPoints.push({
            type: "Feature",
            properties: {
              polygonIndex: i,
              ringIndex: j,
              isStartPoint: true,
              ...properties,
            },
            geometry: {
              type: "Point",
              coordinates: startPoint,
            },
          });
        }
      }
    } else if (feature.geometry.type === "MultiPolygon") {
      // Process each polygon in the MultiPolygon
      for (let j = 0; j < feature.geometry.coordinates.length; j++) {
        const polygon = feature.geometry.coordinates[j];

        // Process each ring of the polygon
        for (let k = 0; k < polygon.length; k++) {
          const ring = polygon[k];
          const transformedRing = [];

          // Transform each point in the ring
          for (let l = 0; l < ring.length; l++) {
            const point = ring[l];
            try {
              const transformedPoint = transformPoint(point, fromEPSG);
              transformedRing.push(transformedPoint);
            } catch (error) {
              console.error(
                `Error transforming point [${point}]: ${error.message}`,
              );
              transformedRing.push(point); // Keep original point to maintain structure
            }
          }

          // Replace the original ring with the transformed one
          polygon[k] = transformedRing;

          // Add the start point as a separate point feature
          if (transformedRing.length > 0) {
            const startPoint = transformedRing[0];
            startPoints.push({
              type: "Feature",
              properties: {
                polygonIndex: i,
                polygonPartIndex: j,
                ringIndex: k,
                isStartPoint: true,
                ...properties,
              },
              geometry: {
                type: "Point",
                coordinates: startPoint,
              },
            });
          }
        }
      }
    }

    // Add transformation metadata to properties
    properties.transformed = true;
    properties.original_epsg = fromEPSG;
    properties.target_epsg = "4326"; // WGS84
  }

  // Add all start points to the GeoJSON
  startPoints.forEach((point) => {
    geoJson.features.push(point);
  });

  return geoJson;
}

// Main function
async function main() {
  try {
    // Get list of JSON files in input folder
    const files = fs
      .readdirSync(inputFolder)
      .filter((file) => file.endsWith(".json"));

    console.log(`Found ${files.length} JSON files to process`);

    // Process each file
    for (const fileName of files) {
      const inputPath = path.join(inputFolder, fileName);
      const outputPath = path.join(outputFolder, fileName);

      // Skip files that already exist in output directory
      if (fs.existsSync(outputPath)) {
        console.log(`Skipping ${fileName} - already processed`);
        continue;
      }

      console.log(`\nProcessing ${fileName}...`);
      try {
        const transformedGeoJson = await processGeoJsonFile(inputPath);
        fs.writeFileSync(
          outputPath,
          JSON.stringify(transformedGeoJson, null, 2),
        );
        console.log(`Saved transformed GeoJSON to ${outputPath}`);
      } catch (error) {
        console.error(`Error processing ${fileName}:`, error);
      }
    }

    console.log("\nProcessing complete!");
  } catch (error) {
    console.error("Error in main process:", error);
  }
}

main();
