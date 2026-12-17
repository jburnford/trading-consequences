// collectionSelector.js - new in the December 2026 rebuild; the original had no collection filter.
// Lists the document collections with this commodity's mentions in each. Click a collection to
// show only its documents; shift-click to add or remove one; click the only active one to clear.

var activeCollections = null;   // null = all collections; otherwise {collectionId: true}
var collectionNames = {};

function loadCollections(error, rows) {
	listOfCollections = error || !rows ? [] : rows;
	collectionNames = {};
	listOfCollections.forEach(function(d) { collectionNames[d.id] = d.collection; });
}

function collectionIsActive(id) { return !activeCollections || !!activeCollections[id]; }

function filterData_byCollection(rows) {
	if (!activeCollections) { return rows; }
	return rows.filter(function(d) { return activeCollections[d.collection]; });
}

function initializeCollections(rows) {
	var holder = d3.select("#collectionSelector").style("display", "inline-block");
	holder.selectAll("div.collectionList").remove();
	var counts = {};
	rows.forEach(function(d) { counts[d.collection] = (counts[d.collection] || 0) + d.count; });
	var data = listOfCollections.map(function(c) {
		return {id: c.id, name: c.collection, documents: +c.documents, mentions: counts[c.id] || 0};
	}).filter(function(d) { return d.mentions > 0; })
	  .sort(function(a, b) { return b.mentions - a.mentions; });
	var max = d3.max(data, function(d) { return d.mentions; }) || 1;
	var bar = d3.scale.linear().domain([0, max]).range([0, 60]);

	var list = holder.append("div").attr("class", "collectionList");
	var rowsSel = list.selectAll("div.collectionRow").data(data).enter().append("div")
		.attr("class", "collectionRow normal")
		.style("cursor", "pointer").style("white-space", "nowrap").style("line-height", "11px")
		.attr("title", function(d) { return d.name + ": " + formatCount(d.documents) + " documents in the database"; })
		.on("click", function(d) {
			if (activeCollections && activeCollections[d.id] && Object.keys(activeCollections).length === 1) {
				activeCollections = null;
			} else if (d3.event.shiftKey && activeCollections) {
				if (activeCollections[d.id]) { delete activeCollections[d.id]; }
				else { activeCollections[d.id] = true; }
				if (!Object.keys(activeCollections).length) { activeCollections = null; }
			} else {
				activeCollections = {};
				activeCollections[d.id] = true;
			}
			paint();
			crunchAndDraw();
		});
	rowsSel.append("span").style("display", "inline-block").style("width", "232px")
		.style("overflow", "hidden").style("text-overflow", "ellipsis").style("vertical-align", "bottom")
		.text(function(d) { return d.name; });
	rowsSel.append("span").attr("class", "collectionBar").style("display", "inline-block").style("height", "7px")
		.style("width", function(d) { return Math.max(1, bar(d.mentions)) + "px"; })
		.style("margin-right", "4px");
	rowsSel.append("span").text(function(d) { return formatCount(d.mentions); });

	function paint() {
		rowsSel.style("color", function(d) { return collectionIsActive(d.id) ? "black" : "#BBBBBB"; });
		rowsSel.select(".collectionBar").style("background-color", function(d) {
			return collectionIsActive(d.id) ? "#A9A9A9" : "#E5E5E5";
		});
	}
	paint();
}
