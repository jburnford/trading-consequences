// queryLoading.js - rebuilt December 2026 (original not archived).
// The original asked a PHP script for the commodity id. Here the id comes from the
// commodity list in data/commodities.csv, so no server code is needed.

var commodityByName = {};
var commodityScope = "vocabulary";   // "vocabulary", a sector name, or "all"

// The text-mined commodity list has many false commodities ("Madras (Cloth)" for the city,
// "So (Dairy Product)" for the word "so"). By default the search offers only the names that
// match the Global Ghost Acres commodity vocabulary; the scope menu can narrow that to one
// sector or widen it to everything that was text-mined.
function commodityInScope(d) {
	if (commodityScope === "all") { return true; }
	if (!d.match) { return false; }
	return commodityScope === "vocabulary" || d.sector === commodityScope;
}

function setupCommodityScope(comData) {
	var sectors = {}, inVocab = 0;
	comData.forEach(function(d) { if (d.match) { inVocab++; sectors[d.sector] = (sectors[d.sector] || 0) + 1; } });
	var sel = d3.select("#commodityScope");
	sel.selectAll("option").remove();
	sel.append("option").attr("value", "vocabulary").text("commodity vocabulary (" + inVocab + ")");
	Object.keys(sectors).sort().forEach(function(s) {
		sel.append("option").attr("value", s).text("  " + s + " (" + sectors[s] + ")");
	});
	sel.append("option").attr("value", "all").text("everything text-mined (" + comData.length + ")");
	sel.on("change", function() {
		commodityScope = this.value;
		fillAutoCompleteCommodityArray(listOfCommodities);
	});
}

function fillAutoCompleteCommodityArray(allData) {
	commodityByName = {};
	var comData = allData.filter(commodityInScope);
	var list = d3.select("#commodityList");
	list.selectAll("option").remove();
	comData.forEach(function(d) {
		commodityByName[d.commodity.toLowerCase()] = d;
		var plain = plainTerm(d.commodity).toLowerCase();
		if (!commodityByName[plain]) { commodityByName[plain] = d; }
	});
	list.selectAll("option").data(comData).enter().append("option")
		.attr("value", function(d) { return d.commodity; });
}

function fillAutoCompleteLocationArray(locations) {
	var list = d3.select("#locationList");
	list.selectAll("option").remove();
	list.selectAll("option").data(locations).enter().append("option")
		.attr("value", function(d) { return d.location; });
}

function findCommodity(text) {
	return commodityByName[String(text || "").trim().toLowerCase()] || null;
}

function commodityNotFound() {
	var field = document.forms["commoditySearch"]["commodity"];
	field.placeholder = commodityScope === "all" ? "no commodity found" : "not found in this list";
	field.value = "";
}

function loadCommodityQuery() {
	if (window.event) { window.event.preventDefault(); }
	var textQuery = document.forms["commoditySearch"]["commodity"].value;
	var found = findCommodity(textQuery);
	if (!found) { commodityNotFound(); return false; }
	if (window.history && history.pushState) {
		history.pushState({com: found.commodity}, "", "?com=" + encodeURIComponent(found.commodity));
	}
	populateVisualizations(found.commodity, found.id);
	return false;
}

function loadLocationQuery() {
	if (window.event) { window.event.preventDefault(); }
	var field = document.forms["locationSearch"]["locationInput"];
	var hit = locationData_byName[nameKey(field.value)] || null;
	if (!hit) {
		field.value = "";
		field.placeholder = "no location found";
		return false;
	}
	highlightLocation(hit.key, true);
	openLocationChart(hit.key);
	return false;
}

function commodityFromURL() {
	var m = /[?&]com=([^&]*)/.exec(window.location.search);
	return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
}
