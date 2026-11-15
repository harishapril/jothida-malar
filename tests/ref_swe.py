# Generates reference positions from Swiss Ephemeris (Moshier mode, Lahiri sidereal) for engine verification.
import swisseph as s, json, random
random.seed(7)
s.set_sid_mode(s.SIDM_LAHIRI)
cases=[]
places=[(13.0827,80.2707),(9.9252,78.1198),(11.0168,76.9558),(10.7905,78.7047),(8.7139,77.7567),(19.076,72.8777),(28.6139,77.2090),(1.3521,103.8198),(51.5074,-0.1278),(40.7128,-74.006),(12.9716,77.5946),(6.9271,79.8612)]
for i in range(60):
    y=random.randint(1925,2025); m=random.randint(1,12); d=random.randint(1,28); h=random.random()*24
    lat,lon=random.choice(places)
    jd=s.julday(y,m,d,h)
    planets=[]
    for pid in (s.SUN,s.MOON,s.MARS,s.MERCURY,s.JUPITER,s.VENUS,s.SATURN):
        r=s.calc_ut(jd,pid,s.FLG_MOSEPH|s.FLG_SIDEREAL|s.FLG_SPEED)[0]
        planets.append([r[0],r[3]])
    rahu=s.calc_ut(jd,s.MEAN_NODE,s.FLG_MOSEPH|s.FLG_SIDEREAL)[0][0]
    cusps,asc=s.houses_ex(jd,lat,lon,b'P',s.FLG_SIDEREAL)
    cases.append(dict(y=y,m=m,d=d,h=h,lat=lat,lon=lon,jd=jd,planets=planets,rahu=rahu,asc=asc[0]))
json.dump(cases,open('tests/ref_swe.json','w'))
print(len(cases),'cases')
