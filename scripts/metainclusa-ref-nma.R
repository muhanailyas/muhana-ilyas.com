# Reference values for scripts/metainclusa-test-nma.mjs (MetaInclusa NMA engine vs R netmeta).
# Run from the repository root:  Rscript scripts/metainclusa-ref-nma.R
suppressMessages({library(netmeta); library(jsonlite)})
data(Senn2013)
d <- subset(Senn2013, studlab != "Willms1999")
write.csv(d[, c("studlab","treat1","treat2","TE","seTE")], "public/uploads/files/metainclusa/data/nma_senn2013_dua_lengan.csv", row.names = FALSE)
n <- netmeta(TE, seTE, treat1, treat2, studlab, data = d, sm = "MD", reference.group = "plac", common = TRUE, random = TRUE)
ord <- n$trts
out <- list(trts = ord, tau2 = n$tau2, Q = n$Q, df = n$df.Q,
  cE = unname(n$TE.common[, "plac"]), cSE = unname(n$seTE.common[, "plac"]),
  rE = unname(n$TE.random[, "plac"]), rSE = unname(n$seTE.random[, "plac"]),
  pC = unname(netrank(n, small.values = "good")$ranking.common), pR = unname(netrank(n, small.values = "good")$ranking.random))
write(toJSON(out, digits = NA, auto_unbox = TRUE), "scripts/metainclusa-ref-nma.json")
cat(as.character(packageVersion("netmeta")), n$tau2, n$Q, "\n")
