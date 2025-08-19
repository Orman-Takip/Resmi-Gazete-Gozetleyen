class GeoJSONMapViewer {
  constructor(mapContainerId, options = {}) {
    this.mapContainerId = mapContainerId;
    this.options = {
      center: options.center || [0, 0],
      zoom: options.zoom || 2,
      tileLayerUrl:
        options.tileLayerUrl ||
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      tileLayerAttribution:
        options.tileLayerAttribution ||
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    };

    this.map = null;
    this.geojsonLayer = null;
    this.geojsonData = null;
    this.currentIndex = 0;
    this.totalFeatures = 0;
    this.propertiesPanel = null;

    this.init();
  }

  init() {
    // Initialize the map
    this.map = L.map(this.mapContainerId).setView(
      this.options.center,
      this.options.zoom,
    );

    // Add tile layer
    L.tileLayer(this.options.tileLayerUrl, {
      attribution: this.options.tileLayerAttribution,
    }).addTo(this.map);

    // Create empty GeoJSON layer
    this.geojsonLayer = L.geoJSON().addTo(this.map);

    // Create control panel
    this.createControlPanel();

    // Create file input
    this.createFileInput();

    // Create properties panel
    this.createPropertiesPanel();
  }

  createControlPanel() {
      // Create custom control
      const controlPanel = L.control({ position: "topright" });

      controlPanel.onAdd = () => {
        const container = L.DomUtil.create("div", "geojson-control-panel");
        container.style.backgroundColor = "white";
        container.style.padding = "10px";
        container.style.borderRadius = "5px";
        container.style.boxShadow = "0 0 10px rgba(0,0,0,0.2)";
        container.style.minWidth = "200px";

        const indexDisplay = L.DomUtil.create("div", "index-display", container);
        indexDisplay.id = "feature-index-display";
        indexDisplay.innerHTML = "No features loaded";
        indexDisplay.style.marginBottom = "8px";
        indexDisplay.style.textAlign = "center";

        // Add jump to index input
        const jumpContainer = L.DomUtil.create(
          "div",
          "jump-container",
          container,
        );
        jumpContainer.style.display = "flex";
        jumpContainer.style.marginBottom = "8px";
        jumpContainer.style.alignItems = "center";

        const jumpLabel = L.DomUtil.create("label", "jump-label", jumpContainer);
        jumpLabel.innerHTML = "Go to:";
        jumpLabel.style.marginRight = "5px";

        const jumpInput = L.DomUtil.create("input", "jump-input", jumpContainer);
        jumpInput.type = "number";
        jumpInput.id = "jump-index-input";
        jumpInput.min = 1;
        jumpInput.style.width = "60px";
        jumpInput.style.marginRight = "5px";

        const jumpButton = L.DomUtil.create(
          "button",
          "jump-button",
          jumpContainer,
        );
        jumpButton.innerHTML = "Go";
        jumpButton.style.padding = "2px 8px";
        L.DomEvent.on(jumpButton, "click", L.DomEvent.stopPropagation);
        L.DomEvent.on(jumpButton, "click", () => this.jumpToFeature());

        // Navigation buttons
        const buttonContainer = L.DomUtil.create(
          "div",
          "button-container",
          container,
        );
        buttonContainer.style.display = "flex";
        buttonContainer.style.justifyContent = "space-between";

        const prevButton = L.DomUtil.create(
          "button",
          "nav-button",
          buttonContainer,
        );
        prevButton.innerHTML = "&larr; Prev";
        prevButton.style.padding = "5px 10px";
        prevButton.style.marginRight = "5px";
        L.DomEvent.on(prevButton, "click", L.DomEvent.stopPropagation);
        L.DomEvent.on(prevButton, "click", () => this.showPreviousFeature());

        const nextButton = L.DomUtil.create(
          "button",
          "nav-button",
          buttonContainer,
        );
        nextButton.innerHTML = "Next &rarr;";
        nextButton.style.padding = "5px 10px";
        L.DomEvent.on(nextButton, "click", L.DomEvent.stopPropagation);
        L.DomEvent.on(nextButton, "click", () => this.showNextFeature());

        // Add toggle checkbox
        const toggleContainer = L.DomUtil.create(
          "div",
          "toggle-container",
          container,
        );
        toggleContainer.style.marginTop = "10px";
        toggleContainer.style.textAlign = "center";

        const toggleLabel = L.DomUtil.create("label", "toggle-label", toggleContainer);
        toggleLabel.innerHTML = "Display as single layer:";
        toggleLabel.style.marginRight = "5px";

        const toggleCheckbox = L.DomUtil.create("input", "toggle-checkbox", toggleContainer);
        toggleCheckbox.type = "checkbox";
        toggleCheckbox.id = "toggle-single-layer";
        L.DomEvent.on(toggleCheckbox, "change", () => this.toggleSingleLayer(toggleCheckbox.checked));

        return container;
      };

      controlPanel.addTo(this.map);
    }

  createFileInput() {
    const fileControl = L.control({ position: "topleft" });

    fileControl.onAdd = () => {
      const container = L.DomUtil.create("div", "geojson-file-input");
      container.style.backgroundColor = "white";
      container.style.padding = "10px";
      container.style.borderRadius = "5px";
      container.style.boxShadow = "0 0 10px rgba(0,0,0,0.2)";

      const fileInput = L.DomUtil.create("input", "file-input", container);
      fileInput.type = "file";
      fileInput.accept = ".json,.geojson";

      L.DomEvent.on(fileInput, "change", (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            try {
              this.geojsonData = JSON.parse(event.target.result);
              this.totalFeatures = this.geojsonData.features.length;

              if (this.totalFeatures > 0) {
                this.currentIndex = 0;

                // Set max value for jump input
                const jumpInput = document.getElementById("jump-index-input");
                if (jumpInput) {
                  jumpInput.max = this.totalFeatures;
                  jumpInput.value = 1;
                }

                this.updateDisplay();
                this.showFeature(this.currentIndex);
                console.log(
                  `Loaded GeoJSON with ${this.totalFeatures} features`,
                );
              } else {
                console.warn("The GeoJSON file does not contain any features");
                document.getElementById("feature-index-display").innerHTML =
                  "No features in file";
                this.updatePropertiesPanel(null);
              }
            } catch (error) {
              console.error("Error parsing GeoJSON:", error);
              document.getElementById("feature-index-display").innerHTML =
                "Error parsing GeoJSON";
              this.updatePropertiesPanel(null);
            }
          };
          reader.readAsText(file);
        }
      });

      return container;
    };

    fileControl.addTo(this.map);
  }

  createPropertiesPanel() {
    // Create properties panel div at the bottom of the page
    this.propertiesPanel = document.createElement("div");
    this.propertiesPanel.id = "properties-panel";
    this.propertiesPanel.style.position = "fixed";
    this.propertiesPanel.style.bottom = "0";
    this.propertiesPanel.style.left = "0";
    this.propertiesPanel.style.width = "100%";
    this.propertiesPanel.style.maxHeight = "30%";
    this.propertiesPanel.style.backgroundColor = "white";
    this.propertiesPanel.style.padding = "10px";
    this.propertiesPanel.style.borderTop = "1px solid #ccc";
    this.propertiesPanel.style.overflowY = "auto";
    this.propertiesPanel.style.boxShadow = "0 -2px 10px rgba(0,0,0,0.1)";
    this.propertiesPanel.innerHTML =
      "<h3>Feature Properties</h3><p>No feature selected</p>";

    document.body.appendChild(this.propertiesPanel);

    // Update map container style to account for properties panel
    const mapContainer = document.getElementById(this.mapContainerId);
    if (mapContainer) {
      mapContainer.style.height = "calc(100vh - 30%)";
    }
  }

  async loadGeoJSON(filePath) {
    try {
      const response = await fetch(filePath);
      if (!response.ok) {
        throw new Error(`Failed to load GeoJSON file: ${response.statusText}`);
      }

      this.geojsonData = await response.json();
      this.totalFeatures = this.geojsonData.features.length;

      if (this.totalFeatures > 0) {
        this.currentIndex = 0;

        // Set max value for jump input
        const jumpInput = document.getElementById("jump-index-input");
        if (jumpInput) {
          jumpInput.max = this.totalFeatures;
          jumpInput.value = 1;
        }

        this.updateDisplay();
        this.showFeature(this.currentIndex);
        console.log(`Loaded GeoJSON with ${this.totalFeatures} features`);
      } else {
        console.warn("The GeoJSON file does not contain any features");
        document.getElementById("feature-index-display").innerHTML =
          "No features in file";
        this.updatePropertiesPanel(null);
      }
    } catch (error) {
      console.error("Error loading GeoJSON:", error);
      document.getElementById("feature-index-display").innerHTML =
        "Error loading GeoJSON";
      this.updatePropertiesPanel(null);
    }
  }

  showFeature(index) {
      if (
        !this.geojsonData ||
        !this.geojsonData.features ||
        this.geojsonData.features.length === 0
      ) {
        return;
      }

      // Clear current layer
      this.geojsonLayer.clearLayers();

      // Get feature at current index
      const feature = this.geojsonData.features[index];

      // Add feature to layer
      this.geojsonLayer = L.geoJSON(feature, {
        style: {
          color: "#3388ff",
          weight: 4,
          opacity: 0.8,
          fillColor: "#3388ff",
          fillOpacity: 0.3,
        },
        pointToLayer: (feature, latlng) => {
          return L.circleMarker(latlng, {
            radius: 8,
            fillColor: "#3388ff",
            color: "#000",
            weight: 1,
            opacity: 1,
            fillOpacity: 0.8,
          });
        },
      }).addTo(this.map);

      // Fit map to feature bounds
      const bounds = this.geojsonLayer.getBounds();
      if (bounds.isValid()) {
        this.map.fitBounds(bounds, { padding: [50, 50] });
      }

      // Update display
      this.updateDisplay();

      // Update properties panel
      this.updatePropertiesPanel(feature);
    }

    toggleSingleLayer(isSingleLayer) {
      if (!this.geojsonData || !this.geojsonData.features) return;

      // Clear current layer
      this.geojsonLayer.clearLayers();

      if (isSingleLayer) {
        // Add entire GeoJSON as a single layer
        this.geojsonLayer = L.geoJSON(this.geojsonData, {
          style: {
            color: "#3388ff",
            weight: 4,
            opacity: 0.8,
            fillColor: "#3388ff",
            fillOpacity: 0.3,
          },
          pointToLayer: (feature, latlng) => {
            return L.circleMarker(latlng, {
              radius: 8,
              fillColor: "#3388ff",
              color: "#000",
              weight: 1,
              opacity: 1,
              fillOpacity: 0.8,
            });
          },
        }).addTo(this.map);

        // Fit map to bounds of all features
        const bounds = this.geojsonLayer.getBounds();
        if (bounds.isValid()) {
          this.map.fitBounds(bounds, { padding: [50, 50] });
        }

        // Update display
        document.getElementById("feature-index-display").innerHTML =
          "Displaying all features as a single layer";
      } else {
        // Revert to individual feature display
        this.showFeature(this.currentIndex);
      }
    }

  showNextFeature() {
    if (!this.geojsonData || this.totalFeatures === 0) return;

    this.currentIndex = (this.currentIndex + 1) % this.totalFeatures;
    this.showFeature(this.currentIndex);
  }

  showPreviousFeature() {
    if (!this.geojsonData || this.totalFeatures === 0) return;

    this.currentIndex =
      (this.currentIndex - 1 + this.totalFeatures) % this.totalFeatures;
    this.showFeature(this.currentIndex);
  }

  jumpToFeature() {
    if (!this.geojsonData || this.totalFeatures === 0) return;

    const jumpInput = document.getElementById("jump-index-input");
    if (jumpInput) {
      let targetIndex = parseInt(jumpInput.value, 10) - 1; // Convert to 0-based index

      // Validate input
      if (isNaN(targetIndex) || targetIndex < 0) {
        targetIndex = 0;
      } else if (targetIndex >= this.totalFeatures) {
        targetIndex = this.totalFeatures - 1;
      }

      this.currentIndex = targetIndex;
      jumpInput.value = targetIndex + 1; // Update input value to reflect valid index
      this.showFeature(this.currentIndex);
    }
  }

  updateDisplay() {
    const indexDisplay = document.getElementById("feature-index-display");
    if (indexDisplay) {
      indexDisplay.innerHTML = `Feature ${this.currentIndex + 1} of ${this.totalFeatures}`;
    }

    // Update jump input to reflect current index
    const jumpInput = document.getElementById("jump-index-input");
    if (jumpInput) {
      jumpInput.value = this.currentIndex + 1;
    }
  }

  updatePropertiesPanel(feature) {
    if (!this.propertiesPanel) return;

    if (!feature) {
      this.propertiesPanel.innerHTML =
        "<h3>Feature Properties</h3><p>No feature selected</p>";
      return;
    }

    // Get feature properties
    const properties = feature.properties || {};

    // Create properties display
    let html = "<h3>Feature Properties</h3>";

    if (Object.keys(properties).length === 0) {
      html += "<p>This feature has no properties</p>";
    } else {
      html += '<table style="width:100%; border-collapse: collapse;">';
      html +=
        '<tr><th style="text-align:left; padding:5px; border-bottom:1px solid #ddd;">Property</th><th style="text-align:left; padding:5px; border-bottom:1px solid #ddd;">Value</th></tr>';

      for (const [key, value] of Object.entries(properties)) {
        let displayValue = value;

        // Format objects and arrays for better display
        if (typeof value === "object" && value !== null) {
          displayValue = JSON.stringify(value);
        }

        html += `<tr>
          <td style="padding:5px; border-bottom:1px solid #eee; font-weight:bold;">${key}</td>
          <td style="padding:5px; border-bottom:1px solid #eee;">${displayValue}</td>
        </tr>`;
      }

      html += "</table>";
    }

    // Add geometry type info
    html += `<p><strong>Geometry Type:</strong> ${feature.geometry.type}</p>`;

    this.propertiesPanel.innerHTML = html;
  }
}

// Export the class
if (typeof module !== "undefined" && module.exports) {
  module.exports = GeoJSONMapViewer;
}
