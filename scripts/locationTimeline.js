// locationTimeline.js - rebuilt December 2026 (original not archived).
// Layout follows Figure 5 of Clifford et al. 2016 and the recovered stylesheet: one column per
// decade, the top fifty locations in alphabetical order, each label sized by its count in that decade.

var minimumMentions = 1;      // threshold filter: total mentions of a location, 1800-1919
var activeContinents = null;  // null = all continents; otherwise {continent: true}
var pinnedLocation = null;
var HIGHLIGHT = "#D2691E";

function setupTimeline(byDecade) {
	d3.select("#locationTimeline").style("display", "block");
	d3.select("#thresholdSlider").style("display", "inline-block");
	d3.select("#mapSelector").style("display", "inline-block");
	d3.select("#locationQuery").style("display", "block");
	setupThresholdSlider();
	drawTimeline();
}

function redrawTimeline() {
	currentData = getTopFifty(locationData_fixed);
	drawTimeline();
}

function drawTimeline() {
	var holder = d3.select("#locationTimeline");
	holder.selectAll("svg").remove();
	holder.selectAll(".locationTag_toolTip").remove();

	var node = holder.node();
	var w = Math.max(node.clientWidth - 40, 700);
	var h = Math.max(node.clientHeight - 30, 320);
	var headH = 18, top = headH + 6;
	var decades = currentData;
	var colW = w / decades.length;

	var svg = holder.append("svg").attr("width", w).attr("height", h).attr("id", "timelineSVG");
	svg.append("g").attr("id", "tagLines");

	var cols = svg.selectAll("g.decade").data(decades).enter().append("g")
		.attr("class", "decade")
		.attr("transform", function(d, i) { return "translate(" + (i * colW) + ",0)"; });

	cols.append("rect").attr("x", 1).attr("y", 0).attr("width", colW - 2).attr("height", headH)
		.attr("fill", "#A9A9A9");
	cols.append("text").attr("class", "decadeLabel").attr("x", colW / 2).attr("y", 13)
		.attr("text-anchor", "middle").text(function(d) { return d.decade + "s"; });

	cols.each(function(dec) {
		var g = d3.select(this);
		if (!dec.locations.length) {
			g.append("text").attr("class", "locationTag").attr("x", colW / 2).attr("y", top + 14)
				.attr("text-anchor", "middle").attr("font-size", "10px").style("fill", "#999").style("cursor", "default")
				.text("no mentions");
			return;
		}
		var ext = d3.extent(dec.locations, function(l) { return l.count; });
		var size = d3.scale.sqrt().domain(ext[0] === ext[1] ? [0, ext[1]] : ext).range([7, 30]);
		// a label is never wider than its column (about 0.56 em per character in a sans-serif face)
		function fitted(l) { return Math.min(size(l.count), (colW - 4) / (0.56 * Math.max(4, l.location.length))); }
		var total = d3.sum(dec.locations, function(l) { return fitted(l) * 1.08; });
		var k = Math.min(1, (h - top - 4) / total);
		var y = top;
		dec.locations.forEach(function(l) {
			l.fs = Math.max(5, fitted(l) * k);
			y += l.fs * 1.08;
			l.x = colW / 2;
			l.y = y - l.fs * 0.2;
		});
		g.selectAll("text.locationTag").data(dec.locations).enter().append("text")
			.attr("class", "locationTag")
			.attr("x", function(l) { return l.x; })
			.attr("y", function(l) { return l.y; })
			.attr("text-anchor", "middle")
			.style("font-size", function(l) { return l.fs + "px"; })
			.text(function(l) { return l.location; })
			.on("mouseover", function(l) { highlightLocation(l.key, false); showTagTip(l); })
			.on("mouseout", function() { hideTagTip(); highlightLocation(pinnedLocation, false); })
			.on("click", function(l) { pinnedLocation = l.key; highlightLocation(l.key, false); openLocationChart(l.key); });
	});

	holder.append("div").attr("class", "locationTag_toolTip mapTip")
		.style("position", "absolute").style("display", "none").style("padding", "2px 5px");

	if (pinnedLocation) { highlightLocation(pinnedLocation, false); }
}

// Colour every label of the same name and join them with a line across the decades.
function highlightLocation(key, pin) {
	if (pin) { pinnedLocation = key; }
	var svg = d3.select("#timelineSVG");
	if (svg.empty()) { return; }
	var decades = currentData, colW = +svg.attr("width") / decades.length, pts = [];
	svg.selectAll("text.locationTag")
		.style("fill", function(l) { return l && l.key === key ? HIGHLIGHT : null; })
		.style("font-weight", function(l) { return l && l.key === key ? "bold" : null; });
	decades.forEach(function(dec, i) {
		dec.locations.forEach(function(l) {
			if (l.key === key) { pts.push([i * colW + l.x, l.y - l.fs * 0.3]); }
		});
	});
	var line = d3.svg.line().interpolate("monotone");
	var sel = svg.select("#tagLines").selectAll("path").data(key && pts.length > 1 ? [pts] : []);
	sel.enter().append("path").attr("class", "locationTagLine");
	sel.attr("d", line).style("stroke", HIGHLIGHT).style("stroke-opacity", 0.35).style("stroke-width", 2);
	sel.exit().remove();
}

function showTagTip(l) {
	var rec = locationData_byName[l.key];
	var ev = d3.event;
	d3.select("#locationTimeline .locationTag_toolTip")
		.style("display", "block")
		.style("left", (ev.pageX > window.innerWidth - 260 ? ev.pageX - 250 : ev.pageX + 12) + "px")
		.style("top", (ev.pageY + 12) + "px")
		.html(escapeHTML(l.location) + "<br>" +
		      formatCount(l.count) + " mentions with " + escapeHTML(com) + " in the " + l.decade + "s" +
		      (rec ? "<br>" + formatCount(rec.total) + " in all decades" : "") +
		      (rec && rec.placements.length > 1 ? "<br>placed on " + rec.placements.length + " gazetteer entries" : ""));
}

function hideTagTip() { d3.select("#locationTimeline .locationTag_toolTip").style("display", "none"); }

// "minimum number of location mentions": a histogram of locations by their total mentions
// (logarithmic bins), with a slider underneath. The original used a brush on the histogram.
function setupThresholdSlider() {
	var holder = d3.select("#thresholdSlider");
	holder.selectAll("svg, input, span").remove();
	var totals = Object.keys(locationData_byName).map(function(k) { return locationData_byName[k].total; });
	var maxT = d3.max(totals) || 1;
	var steps = [1, 2, 3, 5, 10, 20, 30, 50, 100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000, 20000, 50000]
		.filter(function(s) { return s <= maxT; });
	var w = 260, h = 44;
	var counts = steps.map(function(s, i) {
		var hi = i + 1 < steps.length ? steps[i + 1] : Infinity;
		return totals.filter(function(t) { return t >= s && t < hi; }).length;
	});
	var x = d3.scale.ordinal().domain(d3.range(steps.length)).rangeBands([0, w], 0.1);
	var y = d3.scale.sqrt().domain([0, d3.max(counts) || 1]).range([0, h - 12]);
	var svg = holder.append("svg").attr("width", w).attr("height", h).style("display", "block").style("margin-left", "8px");
	svg.selectAll("rect").data(counts).enter().append("rect")
		.attr("class", "thresholdBar")
		.attr("x", function(d, i) { return x(i); }).attr("width", x.rangeBand())
		.attr("y", function(d) { return h - 12 - y(d); }).attr("height", function(d) { return y(d); })
		.attr("fill", "#A9A9A9")
		.append("title").text(function(d, i) { return formatCount(d) + " locations with at least " + formatCount(steps[i]) + " mentions"; });
	svg.selectAll("text").data(steps).enter().append("text")
		.attr("class", "handle_digit").attr("x", function(d, i) { return x(i) + x.rangeBand() / 2; }).attr("y", h - 2)
		.attr("text-anchor", "middle").attr("font-size", "8px").attr("fill", "grey").attr("font-family", "sans-serif")
		.text(function(d) { return d >= 1000 ? (d / 1000) + "k" : d; });
	var label = holder.append("span").attr("class", "normal").style("margin-left", "8px").text("at least 1 mention");
	holder.append("input").attr("type", "range").attr("id", "thresholdInput")
		.attr("min", 0).attr("max", steps.length - 1).attr("step", 1).attr("value", 0)
		.style("width", w + "px").style("display", "block").style("margin-left", "8px")
		.on("input", function() {
			minimumMentions = steps[+this.value];
			label.text("at least " + formatCount(minimumMentions) + " mention" + (minimumMentions === 1 ? "" : "s"));
			svg.selectAll("rect.thresholdBar").attr("fill", function(d, i) { return steps[i] >= minimumMentions ? "#A9A9A9" : "#E5E5E5"; });
			redrawTimeline();
		});
}
