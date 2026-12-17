// locationDetails_timeChart.js - rebuilt December 2026 (original not archived).
// Selecting a label opens a panel with the name's mentions by year, normalized by all
// commodity-location mentions of that year, the gazetteer entries the geoparser placed the
// name on, and example sentences from the documents.

var sentenceCache = {};

var FEATURE_NAMES = {country: "country", ppl: "populated place", pplc: "capital", ppla: "regional capital",
                     fac: "facility", civil: "administrative area", civila: "administrative area",
                     rgn: "region", continent: "continent", water: "water body", mtn: "mountain", other: "other"};

function openLocationChart(key) {
	var rec = locationData_byName[key];
	if (!rec) { return; }
	d3.selectAll(".locationChart").remove();

	var W = Math.min(940, document.getElementById("parentDiv").clientWidth - 80), H = 350;
	var chartW = Math.round(W * 0.46), chartH = 200;
	var panel = d3.select("#parentDiv").append("div").attr("class", "locationChart")
		.style("left", "40px").style("bottom", "30px").style("width", W + "px").style("height", H + "px")
		.style("background-color", "#F5F5F5");

	var head = panel.append("div").style("height", "22px").style("padding-top", "4px");
	head.append("p").attr("id", "chartTitle").attr("class", "chartParagraph cTitle")
		.text(com + " and " + rec.location + ": " + formatCount(rec.total) + " mentions, " +
		      timeBounds[0] + "-" + (timeBounds[1] - 1));
	head.append("p").attr("id", "docLink").attr("class", "chartParagraph")
		.style("cursor", "pointer").style("padding-right", "10px").style("text-decoration", "underline")
		.text("close").on("click", function() { panel.remove(); pinnedLocation = null; highlightLocation(null, false); });

	// chart
	var chartDIV = panel.append("div").attr("class", "chartDIV").style("width", chartW + "px").style("height", (H - 40) + "px")
		.style("overflow-y", "auto");
	chartDIV.append("p").attr("class", "chartParagraph").style("padding-left", "6px")
		.text("mentions per 1,000 commodity-location mentions of the year" + (activeCollections ? " (selected collections)" : ""));
	var m = {l: 38, r: 18, t: 8, b: 22};
	var svg = chartDIV.append("svg").attr("width", chartW - 4).attr("height", chartH);
	var years = d3.range(timeBounds[0], timeBounds[1]);
	var data = years.map(function(y) {
		var n = rec.years[y] || 0, tot = totalCountData[y] || 0;
		return {year: y, count: n, value: tot ? 1000 * n / tot : 0};
	});
	var x = d3.scale.linear().domain([timeBounds[0], timeBounds[1]]).range([m.l, chartW - 4 - m.r]);
	var y = d3.scale.linear().domain([0, d3.max(data, function(d) { return d.value; }) || 1]).nice().range([chartH - m.b, m.t]);
	var bw = Math.max(1, (chartW - 4 - m.l - m.r) / years.length - 0.5);
	svg.selectAll("rect").data(data).enter().append("rect")
		.attr("x", function(d) { return x(d.year); }).attr("width", bw)
		.attr("y", function(d) { return y(d.value); }).attr("height", function(d) { return y(0) - y(d.value); })
		.attr("fill", HIGHLIGHT)
		.append("title").text(function(d) { return d.year + ": " + formatCount(d.count) + " mentions (" + d3.format(".2f")(d.value) + " per 1,000)"; });
	svg.append("g").attr("class", "axis").attr("transform", "translate(0," + (chartH - m.b) + ")")
		.call(d3.svg.axis().scale(x).orient("bottom").tickFormat(d3.format("d")).ticks(8));
	svg.append("g").attr("class", "axis").attr("transform", "translate(" + m.l + ",0)")
		.call(d3.svg.axis().scale(y).orient("left").ticks(5));

	// the gazetteer entries behind this label
	var many = rec.placements.length > 1;
	chartDIV.append("p").attr("class", "chartParagraph placementNote").style("padding", "2px 6px 0 6px").style("color", "grey")
		.text(many ? "The geoparser placed this name on " + rec.placements.length + " gazetteer entries, merged here into one label:"
		           : "Placed by the geoparser on:");
	rec.placements.slice(0, 8).forEach(function(p) {
		chartDIV.append("p").attr("class", "chartParagraph placementRow").style("padding-left", "14px")
			.text(p.location + (p.country ? ", " + p.country : "") + " (" + (FEATURE_NAMES[p.feature] || p.feature || "place") +
			      ", " + d3.format(".1f")(p.lat) + ", " + d3.format(".1f")(p.lon) + "): " + formatCount(p.total));
	});
	if (rec.placements.length > 8) {
		chartDIV.append("p").attr("class", "chartParagraph").style("padding-left", "14px").style("color", "grey")
			.text("and " + (rec.placements.length - 8) + " more, with " +
			      formatCount(d3.sum(rec.placements.slice(8), function(p) { return p.total; })) + " mentions");
	}

	// sentences
	var sentDIV = panel.append("div").attr("class", "sentenceDIV")
		.style("height", (H - 40) + "px").style("overflow-y", "auto").style("padding", "4px 8px");
	sentDIV.append("p").attr("class", "chartParagraph").text("loading example sentences...");

	function show(all) {
		sentDIV.selectAll("*").remove();
		// sentences are stored per gazetteer entry; gather them for every placement of the name
		var byDecade = {};
		if (all) {
			rec.placements.forEach(function(p) {
				var mine = all[p.loID];
				if (!mine) { return; }
				Object.keys(mine).forEach(function(dec) {
					var list = byDecade[dec] || (byDecade[dec] = []);
					mine[dec].forEach(function(s) {
						if (list.length < 2 && collectionIsActive(s.c)) { list.push(s); }
					});
				});
			});
		}
		var decades = Object.keys(byDecade).filter(function(dec) { return byDecade[dec].length; }).sort();
		if (!decades.length) {
			sentDIV.append("p").attr("class", "chartParagraph")
				.text(activeCollections ? "None of the exported example sentences for this name come from the selected collections."
				      : "No example sentences for this name. Examples are sampled only from prose sentences, for the seventy places most mentioned with the commodity in each decade.");
			return;
		}
		sentDIV.append("p").attr("class", "chartParagraph").style("color", "grey")
			.text("Example sentences, up to two per decade, sampled from prose sentences only. They are samples, not the full list, and the text is uncorrected OCR.");
		decades.forEach(function(dec) {
			byDecade[dec].forEach(function(s) {
				var p = sentDIV.append("p").attr("class", "chartParagraph sentences").style("margin-top", "6px");
				p.append("span").style("color", "grey").text(s.y + "  ");
				p.append("span").html(highlightTerms(s.t, [com, rec.location]));
				var src = sentDIV.append("p").attr("class", "chartParagraph").style("color", "grey").style("font-style", "italic");
				if (s.url && /^https?:/.test(s.url)) {
					src.append("a").attr("href", s.url).attr("target", "_blank").style("color", "grey").text(s.doc || "document");
				} else {
					src.append("span").text(s.doc || "");
				}
				if (collectionNames[s.c]) { src.append("span").style("font-style", "normal").text("  [" + collectionNames[s.c] + "]"); }
			});
		});
	}

	if (sentenceCache[comID]) { show(sentenceCache[comID]); }
	else {
		d3.json("data/sentences/" + comID + ".json", function(error, all) {
			if (!error && all) { sentenceCache[comID] = all; }
			show(error ? null : all);
		});
	}
}
