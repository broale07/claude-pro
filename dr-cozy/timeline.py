import json,subprocess,sys
S=1.1  # voice tempo
o1=0.66-0.46/S
fA,fC,fD,fE=0.66,o1+3.52/S,o1+5.2/S,o1+7.15/S
fF=fE+0.4; o2=fF-0.08/S
fG,fH,fI,fJ=o2+1.2/S,o2+2.4/S,o2+4.16/S,o2+4.54/S
anchors=[(0,0),(.66,fA),(3.4,fC),(4.6,fD),(6.0,fE),(6.3,fF),(7.14,fG),(8.0,fH),(9.24,fI),(9.66,fJ),(10.0,fJ+0.34/0.9)]
def f(t):
    for (a,fa),(b,fb) in zip(anchors,anchors[1:]):
        if a<=t<=b: return fa+(t-a)*(fb-fa)/(b-a)
    return anchors[-1][1]
total=anchors[-1][1]
for (a,fa),(b,fb) in zip(anchors,anchors[1:]): print(f"orig {a:.2f}-{b:.2f} -> final {fa:.2f}-{fb:.2f} video rate {(b-a)/(fb-fa):.2f}")
print("total",total)
# retimed video
parts=[];fc=[]
for i,((a,fa),(b,fb)) in enumerate(zip(anchors,anchors[1:])):
    fc.append(f"[0:v]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{(fb-fa)/(b-a):.6f}[v{i}]")
n=len(anchors)-1
fc.append("".join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1:a=0,fps=30[out]")
subprocess.run(["ffmpeg","-v","error","-y","-i","src/orig.mp4","-filter_complex",";".join(fc),"-map","[out]","-c:v","libx264","-crf","12","-pix_fmt","yuv420p","build/retimed.mp4"],check=True)
# audio mix
sfx=[("poof",0.7,0.9,1.2),("hit",2.1,0.8,1.0),("whoosh",2.95,0.6,0.6),("ding",3.0,0.8,1.3),("whoosh",3.3,0.5,0.6),
("hit",5.0,0.9,1.0),("whoosh",6.15,0.6,0.6),("hit",7.9,0.8,1.0),("bubble",8.25,0.7,1.8),("whoosh",8.95,0.6,0.6),("shing",9.3,0.8,1.3)]
inputs=["-i","tts/l1.mp3","-i","tts/l2.mp3"]
chains=[]
chains.append(f"[0:a]atempo={S},highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,adelay={int(o1*1000)}:all=1[v1]")
chains.append(f"[1:a]atempo={S},highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,adelay={int(o2*1000)}:all=1[v2]")
chains.append("[v1][v2]amix=inputs=2:normalize=0,aecho=0.8:0.9:35:0.10,volume=1.0[voice]")
labels=["[voice]"]
for k,(name,t,vol,dur) in enumerate(sfx):
    inputs+=["-i",f"sfx/{name}.mp3"]
    d=int(max(0,f(t)-(0.12 if name=='whoosh' else 0))*1000)
    chains.append(f"[{k+2}:a]atrim=0:{dur},afade=t=out:st={dur*0.6:.2f}:d={dur*0.4:.2f},volume={vol*0.55},adelay={d}:all=1[s{k}]")
    labels.append(f"[s{k}]")
chains.append("".join(labels)+f"amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{total:.3f}[mix]")
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(chains),"-map","[mix]","-ar","48000","-ac","2","build/mix.wav"],check=True)
json.dump({"anchors":anchors,"total":total},open("build/timeline.json","w"))
