# Draw the footer's GitHub tile from scripts/icon/github.html into assets/github.png: the page draws it on a canvas, and render.swift (Emaki's own renderer, copied from the app's scripts/icon/) loads the page in a windowless WebKit view and writes what its exportIcon() returns. So this runs on a Mac with Swift, as the app's icon does. Run from anywhere: Rscript scripts/icon/make-icon.R
args <- commandArgs(trailingOnly = FALSE)
here <- dirname(normalizePath(sub("^--file=", "", grep("^--file=", args, value = TRUE))))
root <- dirname(dirname(here))
out <- file.path(root, "assets", "github.png")
status <- system2("swift", c(file.path(here, "render.swift"), file.path(here, "github.html"), paste0(out, ":256:bleed")))
if (status != 0) stop("render.swift failed")
message("wrote ", out)
