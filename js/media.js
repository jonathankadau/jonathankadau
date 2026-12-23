/* Every image, video and animation on the site is listed here.

   To fill a slot: put the file in images/<project>/ and write its path between the quotes, for example
     "plate-01": "porositi/chunk-front.jpg",
   Images: .jpg .png .webp .gif .svg    Moving: .mp4 .webm (plays silently on a loop while on screen)
   Two versions of a drawing that fade into each other:  "fig-05.5": ["aburdcity/day.webp", "aburdcity/night.webp"],
   A film with a play button:  "film-05": { film: "aburdcity/film.mp4", poster: "aburdcity/still.webp" },
   A very large drawing to look around in:  "plate-01.A": { zoom: "porositi/section", size: [21000, 7200], still: "porositi/plate-01.A.webp" },
   A slot left as "" shows the drifting grid. */
window.MEDIA = {

  /* 01 Porositi */
  "plate-01": "porositi/plate-01.webp",                // Chunk model, front
  "fig-01.11": "porositi/fig-01.11.webp",              // Chunk model, side
  "fig-01.2": "porositi/fig-01.2.webp",                // Program process diagram
  "fig-01.5": "porositi/fig-01.5.webp",                // Axonometric, systems exposed
  "fig-01.0": "porositi/fig-01.0.webp",                // Key diagram: program elevation
  "plate-01.A": { zoom: "porositi/section", size: [21000, 7200], still: "porositi/plate-01.A.webp" }, // Longitudinal section, final
  "plate-01.B": "porositi/plate-01.B.webp",            // Longitudinal section, midterm
  "plate-01.C": "porositi/plate-01.C.webp",            // Upper level plan
  "plate-01.D": "porositi/plate-01.D.webp",            // Ground level plan
  "fig-01.3": "porositi/fig-01.3.webp",                // Process model, frame study 01
  "fig-01.4": "porositi/fig-01.4.webp",                // Process model, frame study 02
  "fig-01.6": "porositi/fig-01.6.webp",                // Process model, frame study 03
  "fig-01.7": "porositi/fig-01.7.webp",                // Process model, frame study 04
  "fig-01.8": "porositi/fig-01.8.webp",                // Chunk model, detail
  "fig-01.9": "porositi/fig-01.9.webp",                // Chunk model, section cut
  "fig-01.10": "porositi/fig-01.10.webp",              // Chunk model, rear

  /* 02 Mapscape */
  "plate-02": "mapscape/plate-02.webp",                // Perspective, from the piazza
  "fig-02.1": "mapscape/fig-02.1.webp",                // Map diagram
  "fig-02.0": "mapscape/fig-02.0.webp",                // Mass forming diagram
  "fig-02.3": "mapscape/fig-02.3.webp",                // Perspective, inside the framework
  "fig-02.2": "mapscape/fig-02.2.webp",                // Process diagram
  "plate-02.A": "mapscape/plate-02.A.webp",            // Section axonometric
  "plate-02.B": "mapscape/plate-02.B.webp",            // Section
  "fig-02.4": "mapscape/fig-02.4.webp",                // Plans

  /* 03 Gotham Crossing */
  "plate-03": "gotham-crossing/plate-03.webp",         // Physical model, perspective
  "fig-03.0": "gotham-crossing/fig-03.0.webp",         // Physical model, overall
  "fig-03.1": "gotham-crossing/fig-03.1.webp",         // Detail, cable at compression member
  "plate-03.A": "gotham-crossing/plate-03.A.webp",     // Exploded axonometric, bridge tectonics

  /* 04 Oyler Wu Work */
  "plate-04": "oyler-wu/plate-04.webp",                // Stair, interior render
  "fig-04.7": "oyler-wu/fig-04.7.webp",                // Stair, atrium render
  "fig-04.1": "oyler-wu/fig-04.1.webp",                // Exterior render, street
  "fig-04.2": "oyler-wu/fig-04.2.webp",                // Exterior render, corner
  "fig-04.3": "oyler-wu/fig-04.3.webp",                // Exploded axonometric
  "fig-04.5": "oyler-wu/fig-04.5.webp",                // Building section
  "fig-04.4": "oyler-wu/fig-04.4.webp",                // Facade tectonics, exploded
  "fig-04.6": "oyler-wu/fig-04.6.webp",                // Facade connection detail
  "fig-04.0": "oyler-wu/fig-04.0.webp",                // Key diagram: facade detail section
  "fig-04.8": "oyler-wu/fig-04.8.webp",                // Stair, overall axonometric
  "fig-04.11": "oyler-wu/fig-04.11.webp",              // Stair tectonics, exploded
  "fig-04.9": "oyler-wu/fig-04.9.webp",                // Stair model 01
  "fig-04.10": "oyler-wu/fig-04.10.webp",              // Stair model 02
  "fig-04.12": "oyler-wu/fig-04.12.webp",              // Stair detail 01
  "fig-04.13": "oyler-wu/fig-04.13.webp",              // Stair detail 02

  /* 05 AbUrdCity */
  "film-05": { film: "aburdcity/film-05.mp4", poster: "aburdcity/film-05.webp" }, // Project film (video)
  "plate-05.A": "aburdcity/plate-05.A.webp",           // Close view, street
  "fig-05.1": "aburdcity/fig-05.1.webp",               // Cinema render 01
  "fig-05.2": "aburdcity/fig-05.2.webp",               // Cinema render 02
  "anim-05": "aburdcity/anim-05.mp4",                  // Rotating model (animation)
  "fig-05.4": "aburdcity/fig-05.4.webp",               // Cinema render 03
  "fig-05.3": "aburdcity/fig-05.3.webp",               // Key view, city context
  "fig-05.0": "aburdcity/fig-05.0.webp",               // Key diagram: problem, absurdity, solution
  "fig-05.5": ["aburdcity/fig-05.5.webp", "aburdcity/fig-05.5-night.webp"], // Line drawing, plan
  "fig-05.6": ["aburdcity/fig-05.6.webp", "aburdcity/fig-05.6-night.webp"], // Line drawing, section
  "fig-05.7": "aburdcity/fig-05.7.webp",               // Detail plan
  "fig-05.8": "aburdcity/fig-05.8.webp",               // Detail section
  "fig-05.9": "aburdcity/fig-05.9.webp",               // Model, view 01
  "fig-05.11": "aburdcity/fig-05.11.webp",             // Final model
  "fig-05.10": "aburdcity/fig-05.10.webp",             // Interior render
  "fig-05.12": "aburdcity/fig-05.12.webp",             // Close view, underside

  /* 06 Hernan Vertical */
  "plate-06.A": "hernan-vertical/plate-06.A.webp",     // Landscape view, desert
  "plate-06": "hernan-vertical/plate-06.webp",         // Axonometric 01
  "fig-06.9": "hernan-vertical/fig-06.9.webp",         // Axonometric 02
  "fig-06.10": "hernan-vertical/fig-06.10.webp",       // Axonometric 03
  "fig-06.0": "hernan-vertical/fig-06.0.webp",         // Key diagram: physical model 01
  "film-06": { film: "hernan-vertical/film-06.mp4", poster: "hernan-vertical/film-06.webp" }, // Project film (video)
  "fig-06.1": "hernan-vertical/fig-06.1.webp",         // Form study 01
  "fig-06.2": "hernan-vertical/fig-06.2.webp",         // Form study 02
  "fig-06.3": "hernan-vertical/fig-06.3.webp",         // Form study 03
  "fig-06.4": "hernan-vertical/fig-06.4.webp",         // Form study 04
  "fig-06.5": "hernan-vertical/fig-06.5.webp",         // Symmetry process
  "fig-06.6": "hernan-vertical/fig-06.6.webp",         // Render, chrome study
  "anim-06": "hernan-vertical/anim-06.mp4",            // Movement study (animation)
  "fig-06.7": "hernan-vertical/fig-06.7.webp",         // Orthographic set 01
  "fig-06.8": "hernan-vertical/fig-06.8.webp",         // Orthographic set 02
  "fig-06.12": "hernan-vertical/fig-06.12.webp",       // Render 01
  "fig-06.13": "hernan-vertical/fig-06.13.webp",       // Render 02
  "fig-06.14": "hernan-vertical/fig-06.14.webp",       // Render 03
  "fig-06.15": "hernan-vertical/fig-06.15.webp",       // Render 04
  "fig-06.16": "hernan-vertical/fig-06.16.webp",       // Render 05
  "plate-06.B": "hernan-vertical/plate-06.B.webp",     // Section
  "fig-06.11": "hernan-vertical/fig-06.11.webp",       // Film still, camera 1
  "fig-06.17": "hernan-vertical/fig-06.17.webp",       // Film still, camera 1
  "fig-06.18": "hernan-vertical/fig-06.18.webp",       // Film still, camera 1
  "fig-06.19": "hernan-vertical/fig-06.19.webp",       // Film still, camera 3
  "fig-06.20": "hernan-vertical/fig-06.20.webp",       // Film still, camera 4
  "fig-06.21": "hernan-vertical/fig-06.21.webp",       // Film still, camera 5
  "fig-06.22": "hernan-vertical/fig-06.22.webp",       // Film still, camera 6
  "fig-06.23": "hernan-vertical/fig-06.23.webp",       // Film still, camera 7
  "fig-06.24": "hernan-vertical/fig-06.24.webp",       // Interior, room
  "fig-06.26": "hernan-vertical/fig-06.26.webp",       // Physical model 02
  "fig-06.27": "hernan-vertical/fig-06.27.webp",       // Exhibition, installation

  /* 07 Curated Images */
};
