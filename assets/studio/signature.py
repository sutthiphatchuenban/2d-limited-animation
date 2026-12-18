import numpy as np
def signature(style, seconds):
    t=np.arange(round(seconds*24000))/24000
    root,third={'thriller':(73.42,1.19),'drama':(110,1.26),'scifi':(82.41,1.498),'adventure':(98,1.26),'quiet':(130.81,1.498)}[style]
    q=np.maximum(0,t-seconds*.165)
    tau=2*np.pi
    air=np.convolve(np.random.default_rng(91).normal(size=len(t)),np.ones(12)/12,'same')
    swell=.085*air*np.sin(np.pi*np.minimum(1,t/(seconds*.33)))**3
    bass=.17*np.sin(tau*(root*q-2*np.exp(-q*15)))*np.exp(-q*2.6)
    chord=sum(.036*np.sin(tau*root*f*q)*np.exp(-q*.92) for f in (1,2,2*third,3.002))
    return (swell+(bass+chord)*(1-np.exp(-90*q)))*np.clip(seconds-t,0,1)*(.45 if style in ('quiet','drama') else 1)
