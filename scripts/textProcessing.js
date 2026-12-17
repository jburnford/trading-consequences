// textProcessing.js - rebuilt December 2026 (original not archived).

function escapeHTML(s) {
	return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function escapeRegExp(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

// The database stores commodity names such as "Fish (Food)"; the word printed in the text is "Fish".
function plainTerm(s) { return String(s).replace(/\s*\(.*\)\s*$/, ""); }

// Escape a sentence and mark the commodity and the location with the .bold class of the original stylesheet.
function highlightTerms(sentence, terms) {
	var html = escapeHTML(sentence);
	terms.forEach(function(t) {
		t = plainTerm(t);
		if (!t) { return; }
		var re = new RegExp("(" + escapeRegExp(escapeHTML(t)) + ")", "gi");
		html = html.replace(re, '<span class="bold">$1</span>');
	});
	return html;
}

function formatCount(n) { return d3.format(",")(n); }
