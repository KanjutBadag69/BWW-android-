/*:
 * @target MZ MV
 * @plugindesc Silently preloads up to 5 connected maps (via Transfer Player events) for faster web transitions.
 */
(() => {
    const preloadedMaps = new Set();

    const preloadMapData = function(mapId) {
        if (!mapId || mapId <= 0 || preloadedMaps.has(mapId)) return;
        preloadedMaps.add(mapId);

        const filename = "Map%1.json".format(mapId.padZero(3));
        const xhr = new XMLHttpRequest();
        xhr.open("GET", "data/" + filename);
        xhr.overrideMimeType("application/json");
        xhr.onload = function() {
            if (xhr.status < 400) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    // Preload the tileset images used by this map
                    if (data.tilesetId && $dataTilesets && $dataTilesets[data.tilesetId]) {
                        const tilesetNames = $dataTilesets[data.tilesetId].tilesetNames;
                        for (const name of tilesetNames) {
                            if (name) ImageManager.loadTileset(name);
                        }
                    }
                    // Preload parallax background if the map has one
                    if (data.parallaxName) {
                        ImageManager.loadParallax(data.parallaxName);
                    }
                } catch (e) {
                    // Ignore parse errors during background preload
                }
            }
        };
        xhr.send();
    };

    const _Scene_Map_onMapLoaded = Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded = function() {
        _Scene_Map_onMapLoaded.call(this);

        // Find up to 5 unique destination map IDs from Transfer Player (code 201) events
        const targets = new Set();
        if ($dataMap && $dataMap.events) {
            for (const ev of $dataMap.events) {
                if (!ev || !ev.pages) continue;
                for (const page of ev.pages) {
                    if (!page.list) continue;
                    for (const cmd of page.list) {
                        // Code 201 = Transfer Player, parameters[0] === 0 means direct designation
                        if (cmd.code === 201 && cmd.parameters && cmd.parameters[0] === 0) {
                            const targetId = cmd.parameters[1];
                            if (targetId !== $gameMap.mapId()) {
                                targets.add(targetId);
                            }
                        }
                        if (targets.size >= 5) break;
                    }
                    if (targets.size >= 5) break;
                }
                if (targets.size >= 5) break;
            }
        }

        // Delay slightly so the current map renders smoothly first
        setTimeout(() => {
            for (const id of targets) {
                preloadMapData(id);
            }
        }, 500);
    };
})();