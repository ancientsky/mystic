// Domestic mobility. w = relative daily traveller flow (0..1, 1 = Taipei–New Taipei). Each unordered pair is listed once
// per mode and is symmetric. Weights are judgement-calibrated on commuting zones (生活圈), not a published OD matrix.
const parse = (s) => s.trim().split(/\s+/).map((x) => {
  const [pair, w] = x.split('=');
  const [a, b] = pair.split('-');
  return [a, b, +w];
});

export const COMMUTE = parse(`
  TPE-NWT=1 TPE-KEE=0.10 NWT-KEE=0.13 TPE-TAO=0.16 NWT-TAO=0.24 TPE-ILA=0.035 NWT-ILA=0.03
  TAO-HSQ=0.085 TAO-HSZ=0.04 HSQ-HSZ=0.26 HSQ-MIA=0.055 HSZ-MIA=0.055 TAO-MIA=0.01 TAO-ILA=0.004
  MIA-TXG=0.06 TXG-CHA=0.21 TXG-NAN=0.11 CHA-NAN=0.05 CHA-YUN=0.045 NAN-YUN=0.03 TXG-YUN=0.02 TXG-HUA=0.002
  YUN-CYQ=0.045 YUN-CYI=0.03 CYQ-CYI=0.17 CYQ-TNN=0.055 CYI-TNN=0.02 NAN-CYQ=0.01
  TNN-KHH=0.12 KHH-PIF=0.22 PIF-TTT=0.008 KHH-TTT=0.004 HUA-TTT=0.02 ILA-HUA=0.012`);

// West corridor HSR + TRA trunk, South-link line, North-link/East line.
export const RAIL = parse(`
  TPE-TAO=0.06 TPE-HSQ=0.04 TPE-HSZ=0.03 TPE-MIA=0.012 TPE-TXG=0.075 TPE-CHA=0.018 TPE-YUN=0.012 TPE-CYQ=0.013 TPE-CYI=0.01
  TPE-TNN=0.03 TPE-KHH=0.05 NWT-TXG=0.03 NWT-TNN=0.012 NWT-KHH=0.02 NWT-HSQ=0.02 TAO-TXG=0.03 TAO-KHH=0.012 TAO-TNN=0.008
  HSQ-TXG=0.018 TXG-CYQ=0.008 TXG-TNN=0.02 TXG-KHH=0.03 CHA-TNN=0.006 CYI-KHH=0.008 CYQ-KHH=0.006 CHA-HSZ=0.004
  TPE-ILA=0.02 TPE-HUA=0.022 TPE-TTT=0.008 NWT-HUA=0.01 ILA-HUA=0.01 HUA-TTT=0.01 KHH-TTT=0.01 KEE-ILA=0.004`);

export const AIR = parse(`
  TPE-KIN=0.02 TPE-LIE=0.004 TPE-PEN=0.012 TPE-TTT=0.006 TPE-HUA=0.004 TXG-KIN=0.008 TXG-PEN=0.006 TXG-LIE=0.0008
  KHH-PEN=0.014 KHH-KIN=0.006 TNN-KIN=0.003 TNN-PEN=0.003 CYQ-PEN=0.0015 CYQ-KIN=0.0015 TXG-HUA=0.001 KHH-HUA=0.0015`);

export const SEA = parse(`
  KEE-LIE=0.0025 KHH-PEN=0.004 CYQ-PEN=0.006 TNN-PEN=0.001 KIN-LIE=0.0002`);
