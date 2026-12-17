// about.js - recovered from the Internet Archive; the jQuery width call and unitless sizes were replaced in December 2026.
function logoTag(){
	d3.select("#logoTag")
		.selectAll("p")
		.on("click", function(){
			var about_w = 500;
			var about_h = 740;
			
			var right = document.getElementById("parentDiv").clientWidth - 100 - 10;
			var left = right-about_w;
			
		
			d3.select("#aboutDIV")
				.style("display", "inline")
				.style("width", about_w + "px")
				.style("height", Math.min(about_h, window.innerHeight - 80) + "px")
				.style("top", "35px")
				.style("left", left + "px")
				.on("click", function(){
					d3.select(this)
						.style("display", "none");
				});
		})
		
}