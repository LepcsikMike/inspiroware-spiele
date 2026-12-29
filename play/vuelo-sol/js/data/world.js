// Erzeugt von tools/gen_data.py. Flugplaetze und Funkfeuer: OurAirports (gemeinfrei). Gelaende und Luftbilder: Copernicus DEM und Sentinel-2 ueber Major TOM.
// Koordinaten: e = Ost, n = Nord in Metern (Mercator, winkeltreu), Ursprung 28.4 N, 15.9 W.
export const WORLD = {
 "proj": {
  "lat0": 28.4,
  "lon0": -15.9,
  "k0": 0.8803153966522161,
  "a": 6378137.0,
  "e2": 0.00669437999014
 },
 "magVar": -5.0,
 "islands": [
  {
   "id": "hierro",
   "label": "El Hierro",
   "e0": -223680.0,
   "n0": -86400.0,
   "e1": -192000.0,
   "n1": -58560.0,
   "hw": 528,
   "hh": 464,
   "hres": 60.0,
   "tw": 1056,
   "th": 928,
   "maxh": 1497.6156005859375
  },
  {
   "id": "palma",
   "label": "La Palma",
   "e0": -209280.0,
   "n0": 2880.0,
   "e1": -175680.0,
   "n1": 52800.0,
   "hw": 560,
   "hh": 832,
   "hres": 60.0,
   "tw": 1120,
   "th": 1664,
   "maxh": 2418.243896484375
  },
  {
   "id": "gomera",
   "label": "La Gomera",
   "e0": -144960.0,
   "n0": -45120.0,
   "e1": -114240.0,
   "n1": -17280.0,
   "hw": 512,
   "hh": 464,
   "hres": 60.0,
   "tw": 1024,
   "th": 928,
   "maxh": 1476.898681640625
  },
  {
   "id": "tenerife",
   "label": "Teneriffa",
   "e0": -103680.0,
   "n0": -48000.0,
   "e1": -18240.0,
   "n1": 24000.0,
   "hw": 1424,
   "hh": 1200,
   "hres": 60.0,
   "tw": 2848,
   "th": 2400,
   "maxh": 3701.57568359375
  },
  {
   "id": "canaria",
   "label": "Gran Canaria",
   "e0": 3840.0,
   "n0": -76800.0,
   "e1": 56640.0,
   "n1": -22080.0,
   "hw": 880,
   "hh": 912,
   "hres": 60.0,
   "tw": 1760,
   "th": 1824,
   "maxh": 1943.3468017578125
  },
  {
   "id": "fuerte",
   "label": "Fuerteventura",
   "e0": 133440.0,
   "n0": -42240.0,
   "e1": 207360.0,
   "n1": 42240.0,
   "hw": 1232,
   "hh": 1408,
   "hres": 60.0,
   "tw": 2464,
   "th": 2816,
   "maxh": 791.6187133789062
  },
  {
   "id": "lanzarote",
   "label": "Lanzarote",
   "e0": 195840.0,
   "n0": 46080.0,
   "e1": 246720.0,
   "n1": 116160.0,
   "hw": 848,
   "hh": 1168,
   "hres": 60.0,
   "tw": 1696,
   "th": 2336,
   "maxh": 669.2319946289062
  }
 ],
 "airports": [
  {
   "id": "GCLP",
   "name": "Gran Canaria",
   "sub": "Gando",
   "island": "canaria",
   "iata": "LPA",
   "lat": 27.9319,
   "lon": -15.3866,
   "e": 50311.3,
   "n": -51762.8,
   "elev0": 20.51,
   "slope": -0.003335,
   "runways": [
    {
     "le": "03L",
     "he": "21R",
     "lex": 49752.74,
     "ley": -53197.11,
     "hex": 50879.63,
     "hey": -50328.24,
     "width": 45.1,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 1
    },
    {
     "le": "03R",
     "he": "21L",
     "lex": 49938.9,
     "ley": -53274.34,
     "hex": 51075.61,
     "hey": -50405.48,
     "width": 45.1,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 1
    }
   ],
   "freq": {
    "APP": 120.9,
    "ATIS": 118.6,
    "GND": 121.7,
    "TWR": 118.3
   },
   "patch": {
    "e0": 48800.0,
    "n0": -54240.0,
    "e1": 52000.0,
    "n1": -49360.0,
    "w": 320,
    "h": 488
   }
  },
  {
   "id": "GCLB",
   "name": "El Berriel",
   "sub": "Flugschule, Gran Canaria",
   "island": "canaria",
   "iata": null,
   "lat": 27.782499,
   "lon": -15.5072,
   "e": 38492.9,
   "n": -68235.8,
   "elev0": 7.24,
   "slope": -0.007503,
   "runways": [
    {
     "le": "07",
     "he": "25",
     "lex": 38162.93,
     "ley": -68370.76,
     "hex": 38887.93,
     "hey": -68085.76,
     "width": 20.0,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 0
    }
   ],
   "freq": {},
   "patch": {
    "e0": 37520.0,
    "n0": -69040.0,
    "e1": 39520.0,
    "n1": -67440.0,
    "w": 200,
    "h": 160
   }
  },
  {
   "id": "GCTS",
   "name": "Teneriffa Süd",
   "sub": "Reina Sofía",
   "island": "tenerife",
   "iata": "TFS",
   "lat": 28.0445,
   "lon": -16.5725,
   "e": -65902.5,
   "n": -39332.2,
   "elev0": 54.06,
   "slope": 0.002194,
   "runways": [
    {
     "le": "07",
     "he": "25",
     "lex": -67382.3,
     "ley": -39917.66,
     "hex": -64413.0,
     "hey": -38757.9,
     "width": 45.1,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 1
    }
   ],
   "freq": {
    "APP": 120.3,
    "ATIS": 118.675,
    "GND": 121.9,
    "TWR": 119.0
   },
   "patch": {
    "e0": -68320.0,
    "n0": -40880.0,
    "e1": -63440.0,
    "n1": -37840.0,
    "w": 488,
    "h": 304
   }
  },
  {
   "id": "GCXO",
   "name": "Teneriffa Nord",
   "sub": "Los Rodeos",
   "island": "tenerife",
   "iata": "TFN",
   "lat": 28.482752,
   "lon": -16.341707,
   "e": -43285.6,
   "n": 9174.7,
   "elev0": 633.97,
   "slope": -0.006965,
   "runways": [
    {
     "le": "12",
     "he": "30",
     "lex": -44775.37,
     "ley": 9729.6,
     "hex": -41803.83,
     "hey": 8614.04,
     "width": 45.1,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 1
    }
   ],
   "freq": {
    "APP": 128.85,
    "ATIS": 118.575,
    "GND": 121.7,
    "TWR": 257.8
   },
   "patch": {
    "e0": -45680.0,
    "n0": 7680.0,
    "e1": -40880.0,
    "n1": 10640.0,
    "w": 480,
    "h": 296
   }
  },
  {
   "id": "GCGM",
   "name": "La Gomera",
   "sub": "Playa Santiago",
   "island": "gomera",
   "iata": "GMZ",
   "lat": 28.0296,
   "lon": -17.2146,
   "e": -128825.9,
   "n": -40977.9,
   "elev0": 216.98,
   "slope": -0.001226,
   "runways": [
    {
     "le": "09",
     "he": "27",
     "lex": -129560.79,
     "ley": -41088.25,
     "hex": -128090.91,
     "hey": -40856.33,
     "width": 29.9,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 1
    }
   ],
   "freq": {
    "GND": 121.7,
    "TWR": 118.4
   },
   "patch": {
    "e0": -130480.0,
    "n0": -42000.0,
    "e1": -127120.0,
    "n1": -39920.0,
    "w": 336,
    "h": 208
   }
  },
  {
   "id": "GCHI",
   "name": "El Hierro",
   "sub": "Los Cangrejos",
   "island": "hierro",
   "iata": "VDE",
   "lat": 27.8148,
   "lon": -17.8871,
   "e": -194728.4,
   "n": -64676.2,
   "elev0": 22.24,
   "slope": 0.009033,
   "runways": [
    {
     "le": "16",
     "he": "34",
     "lex": -195012.5,
     "ley": -64125.15,
     "hex": -194434.38,
     "hey": -65227.35,
     "width": 29.9,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 1
    }
   ],
   "freq": {
    "GND": 121.6,
    "TWR": 118.1
   },
   "patch": {
    "e0": -195920.0,
    "n0": -66160.0,
    "e1": -193520.0,
    "n1": -63200.0,
    "w": 240,
    "h": 296
   }
  },
  {
   "id": "GCLA",
   "name": "La Palma",
   "sub": "Mazo",
   "island": "palma",
   "iata": "SPC",
   "lat": 28.626499,
   "lon": -17.7556,
   "e": -181841.9,
   "n": 25129.2,
   "elev0": 35.0,
   "slope": -0.006459,
   "runways": [
    {
     "le": "36",
     "he": "18",
     "lex": -181822.23,
     "ley": 24029.78,
     "hex": -181861.49,
     "hey": 26228.92,
     "width": 45.1,
     "dle": 0.0,
     "dhe": 0.0,
     "lighted": 1
    }
   ],
   "freq": {
    "APP": 126.1,
    "ATIS": 118.6,
    "GND": 121.8,
    "TWR": 118.9
   },
   "patch": {
    "e0": -182800.0,
    "n0": 23120.0,
    "e1": -180880.0,
    "n1": 27200.0,
    "w": 192,
    "h": 408
   }
  },
  {
   "id": "GCFV",
   "name": "Fuerteventura",
   "sub": "El Matorral",
   "island": "fuerte",
   "iata": "FUE",
   "lat": 28.4527,
   "lon": -13.8638,
   "e": 199540.0,
   "n": 5842.0,
   "elev0": 5.27,
   "slope": 0.006354,
   "runways": [
    {
     "le": "01",
     "he": "19",
     "lex": 199481.39,
     "ley": 3643.2,
     "hex": 199579.77,
     "hey": 7045.79,
     "width": 45.1,
     "dle": 1001,
     "dhe": 460,
     "lighted": 1
    }
   ],
   "freq": {
    "APP": 129.3,
    "ATIS": 118.65,
    "GND": 121.7,
    "TWR": 118.5
   },
   "patch": {
    "e0": 198560.0,
    "n0": 2720.0,
    "e1": 200480.0,
    "n1": 8000.0,
    "w": 192,
    "h": 528
   }
  },
  {
   "id": "GCRR",
   "name": "Lanzarote",
   "sub": "César Manrique",
   "island": "lanzarote",
   "iata": "ACE",
   "lat": 28.945499,
   "lon": -13.6052,
   "e": 224881.8,
   "n": 60614.1,
   "elev0": 2.52,
   "slope": 0.004646,
   "runways": [
    {
     "le": "03",
     "he": "21",
     "lex": 224333.04,
     "ley": 59533.72,
     "hex": 225430.6,
     "hey": 61683.72,
     "width": 45.1,
     "dle": 87,
     "dhe": 0.0,
     "lighted": 1
    }
   ],
   "freq": {
    "APP": 129.3,
    "ATIS": 118.625,
    "GND": 121.8,
    "TWR": 120.7
   },
   "patch": {
    "e0": 223360.0,
    "n0": 58560.0,
    "e1": 226400.0,
    "n1": 62640.0,
    "w": 304,
    "h": 408
   }
  }
 ],
 "navaids": [
  {
   "id": "BV",
   "name": "La Palma",
   "type": "DME",
   "khz": 112400,
   "e": -181939.8,
   "n": 22364.1
  },
  {
   "id": "BX",
   "name": "La Palma",
   "type": "NDB",
   "khz": 389,
   "e": -181959.4,
   "n": 22375.1
  },
  {
   "id": "FTV",
   "name": "Fuerteventura",
   "type": "VOR-DME",
   "khz": 114100,
   "e": 199471.4,
   "n": 3413.9
  },
  {
   "id": "GDV",
   "name": "Gran Canaria",
   "type": "VOR-DME",
   "khz": 112900,
   "e": 46156.2,
   "n": -35730.8
  },
  {
   "id": "HIE",
   "name": "Hierro",
   "type": "NDB",
   "khz": 376,
   "e": -194659.8,
   "n": -64521.9
  },
  {
   "id": "HR",
   "name": "Hierro",
   "type": "DME",
   "khz": 113200,
   "e": -194659.8,
   "n": -64533.0
  },
  {
   "id": "LGM",
   "name": "La Gomera",
   "type": "VOR-DME",
   "khz": 116000,
   "e": -128855.2,
   "n": -41077.3
  },
  {
   "id": "LPC",
   "name": "Gran Canaria",
   "type": "VOR-DME",
   "khz": 115000,
   "e": 45842.6,
   "n": -63166.0
  },
  {
   "id": "LTE",
   "name": "Lanzarote",
   "type": "VOR-DME",
   "khz": 113700,
   "e": 223784.3,
   "n": 60213.2
  },
  {
   "id": "LZ",
   "name": "Lanzarote",
   "type": "NDB",
   "khz": 310,
   "e": 224215.4,
   "n": 61717.3
  },
  {
   "id": "LZR",
   "name": "Lanzarote",
   "type": "VOR-DME",
   "khz": 115200,
   "e": 234142.4,
   "n": 85206.8
  },
  {
   "id": "TES",
   "name": "Tenerife Sur",
   "type": "NDB",
   "khz": 317,
   "e": -64951.9,
   "n": -38205.5
  },
  {
   "id": "TFN",
   "name": "Tenerife Norte",
   "type": "VOR-DME",
   "khz": 117700,
   "e": -36141.1,
   "n": 15170.9
  },
  {
   "id": "TFS",
   "name": "Tenerife Sur",
   "type": "VOR-DME",
   "khz": 116400,
   "e": -77211.3,
   "n": -43981.5
  },
  {
   "id": "TX",
   "name": "Tenerife Norte",
   "type": "NDB",
   "khz": 410,
   "e": -35053.3,
   "n": 5819.8
  },
  {
   "id": "VR",
   "name": "Gran Canaria",
   "type": "NDB",
   "khz": 365,
   "e": 47048.0,
   "n": -60046.2
  }
 ]
};
