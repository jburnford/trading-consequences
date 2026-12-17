// mapSelector.js - rebuilt December 2026 (original not archived).
// The original drew a small world map whose continents could be switched on and off. Its code and
// appearance are lost, so this is a plain list of continents with bars; click a continent to filter.

function initializeMap(byNumbers) {
	var holder = d3.select("#mapSelector");
	holder.selectAll("div.continentRow, a.continentReset").remove();
	var max = d3.max(byNumbers, function(d) { return d.mentions; }) || 1;
	var bar = d3.scale.linear().domain([0, max]).range([0, 90]);

	var rows = holder.selectAll("div.continentRow").data(byNumbers).enter().append("div")
		.attr("class", "continentRow normal")
		.style("cursor", "pointer").style("white-space", "nowrap").style("line-height", "11px")
		.attr("title", function(d) { return formatCount(d.locations) + " locations"; })
		.on("click", function(d) {
			if (activeContinents && activeContinents[d.continent] && Object.keys(activeContinents).length === 1) {
				activeContinents = null;                       // clicking the only active one clears the filter
			} else if (d3.event.shiftKey && activeContinents) {
				if (activeContinents[d.continent]) { delete activeContinents[d.continent]; }
				else { activeContinents[d.continent] = true; }
				if (!Object.keys(activeContinents).length) { activeContinents = null; }
			} else {
				activeContinents = {};
				activeContinents[d.continent] = true;
			}
			paint();
			redrawTimeline();
		});
	rows.append("span").style("display", "inline-block").style("width", "118px")
		.text(function(d) { return d.name; });
	rows.append("span").attr("class", "continentBar").style("display", "inline-block").style("height", "7px")
		.style("width", function(d) { return Math.max(1, bar(d.mentions)) + "px"; })
		.style("background-color", "#A9A9A9").style("margin-right", "4px");
	rows.append("span").text(function(d) { return formatCount(d.mentions); });

	function paint() {
		rows.style("color", function(d) { return !activeContinents || activeContinents[d.continent] ? "black" : "#BBBBBB"; });
		rows.select(".continentBar").style("background-color", function(d) {
			return !activeContinents || activeContinents[d.continent] ? "#A9A9A9" : "#E5E5E5";
		});
	}
	paint();
}
