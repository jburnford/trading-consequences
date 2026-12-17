// dataCrunching.js - rebuilt December 2026.
// The original file was not archived. Function names follow the calls in the recovered
// index.php page; the bodies are new.
//
// One label per printed name. The geoparser often placed the same printed name on several
// different gazetteer entries (the old display could show "Italy" twice in one decade).
// Here every placement of a name is merged into one label, and the placements behind it
// are listed in the detail panel.

var CONTINENT_NAMES = {AF: "Africa", AS: "Asia", EU: "Europe", NA: "North America",
                       SA: "South America", OC: "Oceania", AN: "Antarctica", "": "Not placed in a country"};

function loadContinentData(error, rows) {
	contData = {};
	if (error || !rows) { return; }
	rows.forEach(function(d) { contData[d.country] = d.continent; });
}

// Totals of all commodity-location relations, by year and by decade, for normalization.
function loadTotalCounts(error, rows) {
	totalCountRows = error || !rows ? [] : rows;
	computeTotalCounts();
}

// Recomputed whenever the collection filter changes, so that the yearly chart is normalized
// by the mentions of the collections on show.
function computeTotalCounts() {
	totalCountData = {};
	totalCountData_decade = {};
	totalCountRows.forEach(function(d) {
		if (activeCollections && !activeCollections[d.collection]) { return; }
		if (!includeTables && +d.table) { return; }
		var y = +d.year, n = +d.count;
		totalCountData[y] = (totalCountData[y] || 0) + n;
		var dec = Math.floor(y / 10) * 10;
		totalCountData_decade[dec] = (totalCountData_decade[dec] || 0) + n;
	});
}

function decadeOf(year) { return Math.floor(year / 10) * 10; }

function nameKey(name) { return String(name).trim().toLowerCase(); }

function listOfDecades() {
	var out = [];
	for (var d = timeBounds[0]; d < timeBounds[1]; d += 10) { out.push(d); }
	return out;
}

// Rows of the per-commodity file, typed, within [timeBounds[0], timeBounds[1]).
function filterData_byTimeBounds(rows) {
	var out = [];
	rows.forEach(function(d) {
		var y = +d.year;
		if (y >= timeBounds[0] && y < timeBounds[1]) {
			out.push({loID: d.loID, key: nameKey(d.location), location: d.location, country: d.country,
			          continent: d.continent || "", lat: +d.lat, lon: +d.lon, feature: d.feature,
			          collection: d.collection, table: +d.table || 0,
			          year: y, decade: decadeOf(y), count: +d.count});
		}
	});
	return out;
}

// [{decade, locations: [{key, location, decade, count, parts: {loID: {continent, count}}}]}]
function processLocationData_nestByDecade(rows) {
	var byDecade = {};
	rows.forEach(function(d) {
		var dec = byDecade[d.decade] || (byDecade[d.decade] = {});
		var l = dec[d.key] || (dec[d.key] = {key: d.key, location: d.location, decade: d.decade, count: 0, parts: {}});
		var p = l.parts[d.loID] || (l.parts[d.loID] = {continent: d.continent, count: 0});
		p.count += d.count;
		l.count += d.count;
	});
	return listOfDecades().map(function(decade) {
		var m = byDecade[decade] || {};
		return {decade: decade, locations: Object.keys(m).map(function(k) { return m[k]; })};
	});
}

// {continent: {loID: placement record}}: one record per gazetteer entry.
function processLocationData_nestByContinent(rows) {
	var out = {};
	rows.forEach(function(d) {
		var c = out[d.continent] || (out[d.continent] = {});
		var l = c[d.loID] || (c[d.loID] = {loID: d.loID, key: d.key, location: d.location, country: d.country,
		                                   continent: d.continent, feature: d.feature, lat: d.lat, lon: d.lon,
		                                   total: 0, years: {}});
		l.total += d.count;
		l.years[d.year] = (l.years[d.year] || 0) + d.count;
	});
	return out;
}

// {loID: placement record}
function processLocationData_nestByLoID(byContinent) {
	var out = {};
	Object.keys(byContinent).forEach(function(c) {
		Object.keys(byContinent[c]).forEach(function(id) { out[id] = byContinent[c][id]; });
	});
	return out;
}

// {key: {key, location, total, years, placements: [placement records, largest first]}}
function processLocationData_nestByName(byLoID) {
	var out = {};
	Object.keys(byLoID).forEach(function(id) {
		var p = byLoID[id];
		var n = out[p.key] || (out[p.key] = {key: p.key, location: p.location, total: 0, years: {}, placements: []});
		n.total += p.total;
		n.placements.push(p);
		Object.keys(p.years).forEach(function(y) { n.years[y] = (n.years[y] || 0) + p.years[y]; });
	});
	Object.keys(out).forEach(function(k) {
		out[k].placements.sort(function(a, b) { return b.total - a.total; });
		out[k].location = out[k].placements[0].location;   // spelling of the largest placement
	});
	return out;
}

// [{continent, name, mentions, locations}] sorted by mentions.
function nestByContinent_numbers(byContinent) {
	return Object.keys(byContinent).map(function(c) {
		var ids = Object.keys(byContinent[c]);
		return {continent: c, name: CONTINENT_NAMES[c] || c, locations: ids.length,
		        mentions: d3.sum(ids, function(id) { return byContinent[c][id].total; })};
	}).sort(function(a, b) { return b.mentions - a.mentions; });
}

// Names for the location search box.
function prepareHelperArray(byName) {
	return Object.keys(byName).sort().map(function(k) { return {location: byName[k].location, key: k}; });
}

// Top fifty names of each decade after the continent and threshold filters, in alphabetical
// order as in the original display. With a continent filter on, a name counts only the
// mentions placed in the chosen continents.
function getTopFifty(byDecade) {
	return byDecade.map(function(dec) {
		var kept = [];
		dec.locations.forEach(function(l) {
			var rec = locationData_byName[l.key];
			if (rec && rec.total < minimumMentions) { return; }
			var count = l.count;
			if (activeContinents) {
				count = 0;
				Object.keys(l.parts).forEach(function(id) {
					if (activeContinents[l.parts[id].continent]) { count += l.parts[id].count; }
				});
			}
			if (count > 0) {
				kept.push({key: l.key, location: rec ? rec.location : l.location, decade: l.decade, count: count,
				           placements: Object.keys(l.parts).length});
			}
		});
		kept.sort(function(a, b) { return b.count - a.count || d3.ascending(a.key, b.key); });
		kept = kept.slice(0, 50);
		kept.sort(function(a, b) { return d3.ascending(a.key, b.key); });
		return {decade: dec.decade, locations: kept};
	});
}
