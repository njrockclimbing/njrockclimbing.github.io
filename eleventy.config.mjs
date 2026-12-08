
import { DateTime } from "luxon";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import pluginRss from "@11ty/eleventy-plugin-rss";
import clean from "eleventy-plugin-clean";
import Image from "@11ty/eleventy-img";

export default async function(eleventyConfig) {

  // Plugins
  await eleventyConfig.addPlugin(clean);

  eleventyConfig.addPlugin(pluginRss);

  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
  filter: (image) => {
    return !image.src.endsWith("mesinkw.gif");
  },
});

  // Breadcrumb filter IDs
  eleventyConfig.addFilter("findById", (collection, field, id) => {
  return collection.find(item => item.data[field] === id);
  });

  // Date filters
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" })
      .setZone("America/New_York")
      .toFormat("dd LLL yyyy hh:mm a");
  });

  eleventyConfig.addFilter("machineDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" })
      .toISO();
  });


  // Helper: remove draft entries
  const published = (items) => {
    return items.filter(item => !item.data.draft);
  };


  // Collections
  eleventyConfig.addCollection("areas", (collectionApi) => {
    const areas = published(
      collectionApi.getFilteredByGlob("./src/areas/*.html")
    );

    console.log("Collected areas:", areas.length);
    return areas;
  });

  eleventyConfig.addCollection("subareas", (collectionApi) => {
    const subareas = published(
      collectionApi.getFilteredByGlob("./src/subareas/*.html")
    );

    console.log("Collected subareas:", subareas.length);
    return subareas;
  });

  eleventyConfig.addCollection("boulders", (collectionApi) => {
    const boulders = published(
      collectionApi.getFilteredByGlob("./src/boulders/*.html")
    );

    console.log("Collected boulders:", boulders.length);
    return boulders;
  });

  eleventyConfig.addCollection("climbs", (collectionApi) => {
    const climbs = published(
      collectionApi.getFilteredByGlob("./src/climbs/*.html")
    );

    console.log("Collected climbs:", climbs.length);
    return climbs;
  });

  // Filter all boulders

  eleventyConfig.addFilter("filterDirectBoulders", (boulders) => {
    return boulders.filter(boulder => !boulder.data.subarea_id);
  });


  // Filter climbs by parent area
  eleventyConfig.addFilter("filterByArea", (climbs, areaId) => {
    return climbs.filter(climb =>
      climb.data.area_id === areaId
    );
  });

  // Filter climbs by sub area
  eleventyConfig.addFilter("filterBySubarea", (boulders, subareaId) => {
  return boulders.filter(boulder =>
    boulder.data.subarea_id === subareaId
    );
  });


  // Filter boulders by parent area
  eleventyConfig.addFilter("filterByAreaBoulders", (boulders, areaId) => {
    return boulders.filter(boulder =>
      boulder.data.area_id === areaId
    );
  });


  // Filter climbs by parent boulder
  eleventyConfig.addFilter("filterByBoulder", (climbs, boulderId) => {
    return climbs.filter(climb =>
      climb.data.boulder_id === boulderId
    );
  });


  // Filter climbs by development status
  eleventyConfig.addFilter("filterByStatus", (climbs, status) => {
    return climbs.filter(climb =>
      climb.data.status === status
    );
  });


  // Existing text filters
  eleventyConfig.addFilter("truncate", (str, words = 20) => {
    if (!str) return "";

    const split = str.split(" ");

    return split.slice(0, words).join(" ") +
      (split.length > words ? "…" : "");
  });

  eleventyConfig.addFilter("strip_html", (str) => {
    return str ? str.replace(/<[^>]*>/g, "") : "";
  });


  // Draft preprocessing
  eleventyConfig.addPreprocessor("drafts", "*", (data, content) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") {
      return false;
    }
  });

  // Youtube Shortcode
  eleventyConfig.addShortcode("youtube", (url, title) => {
    const input = String(url).trim();
    const bareId = input.match(/^[a-zA-Z0-9_-]{11}$/);
    const match = bareId || input.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
      if (!match) {
        throw new Error(`youtube shortcode: couldn't extract a video ID from "${url}"`);
      }
    const id = bareId ? bareId[0] : match[1];
    const safeTitle = String(title || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

    return `<div style="position: relative; width: 100%; padding-top: 56.25%; margin-bottom: 1em;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/${id}"
    title="${safeTitle}"
    frameborder="0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    referrerpolicy="strict-origin-when-cross-origin"
    allowfullscreen
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe>
 </div>`;
   });


  // Passthrough copies
  eleventyConfig.addPassthroughCopy("./src/fonts");
  eleventyConfig.addPassthroughCopy("./src/css");
  eleventyConfig.addPassthroughCopy("./src/images");
  eleventyConfig.addPassthroughCopy("./src/js");


return {
  templateFormats: ["njk", "html"],
  htmlTemplateEngine: "njk",
  markdownTemplateEngine: "njk",

    dir: {
      input: "src",
      output: "docs",
      includes: "includes",
    },
  };
};
