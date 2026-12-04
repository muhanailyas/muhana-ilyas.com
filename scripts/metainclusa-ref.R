# Reference values for scripts/metainclusa-test.mjs (MetaInclusa engine vs R).
# Run from the repository root:  Rscript scripts/metainclusa-ref.R   (needs meta >= 9.0, metafor, jsonlite)
suppressMessages({library(meta); library(metafor); library(jsonlite)})
D <- "public/uploads/files/metainclusa/data/"
rd <- function(f) read.csv(paste0(D, f))
S <- function(m) list(
  cE=m$TE.common, cL=m$lower.common, cU=m$upper.common, cP=m$pval.common,
  rE=m$TE.random, rL=m$lower.random, rU=m$upper.random, rP=m$pval.random,
  tau2=m$tau2, t2L=m$lower.tau2, t2U=m$upper.tau2, Q=m$Q, I2=m$I2, I2L=m$lower.I2, I2U=m$upper.I2, H=m$H, HL=m$lower.H, HU=m$upper.H,
  piL=m$lower.predict, piU=m$upper.predict, wC=m$w.common/sum(m$w.common)*100, wR=m$w.random/sum(m$w.random)*100,
  TE=m$TE, seTE=m$seTE, lower=m$lower, upper=m$upper)
out <- list()
x <- rd("prevalensi_rvd_ppcm.csv")
for (sm in c("PRAW","PLOGIT","PAS")) for (tm in c("DL","REML","PM")) {
  m <- metaprop(kejadian, total, studlab=studi, data=x, sm=sm, method="Inverse", method.tau=tm, prediction=TRUE)
  out[[paste("prop",sm,tm)]] <- S(m) }
m <- metaprop(kejadian, total, studlab=studi, data=x, sm="PRAW", method.tau="PM", prediction=TRUE)
mi <- metainf(update(m, prediction=FALSE), pooled="random"); out$loo <- list(TE=mi$TE[1:14], lower=mi$lower[1:14], upper=mi$upper[1:14], tau2=mi$tau2[1:14], I2=mi$I2[1:14])
mc <- metacum(m, pooled="random", sortvar=tahun); out$cum <- list(TE=mc$TE[1:14], lower=mc$lower[1:14], upper=mc$upper[1:14])
eg <- metabias(m, method.bias="Egger"); out$egger <- list(bias=unname(eg$estimate[1]), se=unname(eg$estimate[2]), t=unname(eg$statistic), p=eg$p.value)
bg <- metabias(m, method.bias="Begg", k.min=3); out$begg <- list(z=unname(bg$statistic), p=bg$p.value, tau=unname(bg$estimate[1]))
tf <- trimfill(m); out$tf <- list(k0=tf$k0, rE=tf$TE.random, rL=tf$lower.random, rU=tf$upper.random)
bj <- baujat(m, plot=FALSE)
out$baujat <- list(x=bj$x, y=bj$y)
mr <- metareg(m, ~tahun); out$mr <- list(b=unname(coef(mr)), se=unname(mr$se), p=unname(mr$pval), tau2=mr$tau2, R2=mr$R2, QE=mr$QE, QM=mr$QM, I2=mr$I2)
mrh <- metareg(m, ~tahun, method.random.ci="HK"); out$mrhk <- list(b=unname(coef(mrh)), se=unname(mrh$se), p=unname(mrh$pval))
ms <- update(m, subgroup=modalitas); out$sub <- list(Qb=ms$Q.b.random, p=ms$pval.Q.b.random, rE=unname(ms$TE.random.w), tau2=unname(ms$tau2.w))
x <- rd("lvef_ppcm_rerata.csv"); m <- metamean(n, mean_lvef, sd_lvef, studlab=studi, data=x, method.tau="REML", prediction=TRUE); out$mean <- S(m)
x <- rd("zf_sukses_rr.csv")
for (sm in c("RR","OR","RD")) { m <- metabin(kejadian_zf, n_zf, kejadian_nzf, n_nzf, studlab=studi, data=x, sm=sm, method="Inverse", method.tau="PM", prediction=TRUE); out[[paste("bin",sm)]] <- S(m)
  m2 <- metabin(kejadian_zf, n_zf, kejadian_nzf, n_nzf, studlab=studi, data=x, sm=sm, method="MH", method.tau="PM", prediction=TRUE); out[[paste("binMH",sm)]] <- S(m2) }
x <- rd("akupunktur_efek_samping.csv")
for (o in unique(x$luaran)) for (ex in c(TRUE,FALSE)) { m <- metabin(kejadian_akupunktur, n_akupunktur, kejadian_kontrol, n_kontrol, studlab=studi, data=x, subset=luaran==o, sm="OR", method="MH", MH.exact=ex); out[[paste("acu",o,ex)]] <- S(m) }
x <- rd("zf_durasi_md.csv")
for (sm in c("MD","SMD")) { m <- metacont(n_zf, mean_zf, sd_zf, n_nzf, mean_nzf, sd_nzf, studlab=studi, data=x, sm=sm, method.tau="REML", prediction=TRUE); out[[paste("cont",sm)]] <- S(m)
  mh <- update(m, method.random.ci="HK"); out[[paste("contHK",sm)]] <- S(mh)
  mhts <- update(m, method.predict="HTS"); out[[paste("contHTS",sm)]] <- S(mhts) }
x <- rd("komposit_hr.csv"); m <- metagen(TE=log(c(4.22,2.06,2.38)), lower=log(c(1.44,0.72,0.87)), upper=log(c(12.41,5.87,6.53)), sm="HR", method.tau="REML", method.random.ci="HK", prediction=TRUE); out$genHR <- S(m)
m <- metacor(cor=c(0.3,0.45,0.2,0.5,0.1), n=c(50,80,120,40,200), method.tau="REML", prediction=TRUE); out$cor <- S(m)
x <- rd("gerd_bipolar.csv")
m <- metabin(kejadian_terpapar, n_terpapar, kejadian_tidak, n_tidak, studlab=studi, data=x, subset=arah=="GERD -> bipolar", sm="OR", method="MH", method.tau="DL", prediction=TRUE); out$gerd <- S(m)
m <- metabin(kejadian_terpapar, n_terpapar, kejadian_tidak, n_tidak, studlab=studi, data=x, subset=arah=="Bipolar -> GERD", sm="OR", method="MH", method.tau="DL", prediction=TRUE); out$bd <- S(m)
m <- metabin(kejadian_zf, n_zf, kejadian_nzf, n_nzf, studlab=studi, data=rd("zf_sukses_rr.csv"), sm="RR", method="MH", method.tau="DL", prediction=TRUE); out$zfMHDL <- S(m)
write(toJSON(out, digits=NA, auto_unbox=TRUE, na="null"), "scripts/metainclusa-ref.json")
cat("ok", length(out), "\n")
