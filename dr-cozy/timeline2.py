import json,subprocess
S=1.1
o1=0.66-0.24/S
fA=0.66; n1=lambda t:o1+t/S
fC,fD,fE=n1(3.6),n1(5.16),n1(6.9)
fF=fE+0.35; o2=fF-0.0/S; n2=lambda t:o2+t/S
fG,fH,fI,fJ=n2(1.24),n2(2.28),n2(4.14),n2(5.0)
anchors=[(0,0),(.66,fA),(3.4,fC),(4.6,fD),(6.0,fE),(6.3,fF),(7.14,fG),(8.0,fH),(9.24,fI),(10.0,fJ)]
audio_end=n2(5.6)
total=audio_end+0.35
def f(t):
    for (a,fa),(b,fb) in zip(anchors,anchors[1:]):
        if a<=t<=b: return fa+(t-a)*(fb-fa)/(b-a)
    return anchors[-1][1]
for (a,fa),(b,fb) in zip(anchors,anchors[1:]): print(f"orig {a:.2f}-{b:.2f} -> {fa:.2f}-{fb:.2f} rate {(b-a)/(fb-fa):.2f}")
print("video ends",fJ,"total",total)
fc=[]
for i,((a,fa),(b,fb)) in enumerate(zip(anchors,anchors[1:])):
    fc.append(f"[0:v]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{(fb-fa)/(b-a):.6f}[v{i}]")
n=len(anchors)-1
fc.append("".join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1:a=0,fps=30,tpad=stop_mode=clone:stop_duration={max(0,total-fJ)+0.1:.3f}[out]")
subprocess.run(["ffmpeg","-v","error","-y","-i","src/orig.mp4","-filter_complex",";".join(fc),"-map","[out]","-t",f"{total:.3f}","-c:v","libx264","-crf","12","-pix_fmt","yuv420p","build/retimed.mp4"],check=True)
sfx=[("poof",0.72,0.5,1.0),("ding",3.0,0.4,1.0),("shing",9.3,0.45,1.0)]
inputs=["-i","tts2/l1.mp3","-i","tts2/l2.mp3"]
ch=[]
v="highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80"
ch.append(f"[0:a]atempo={S},{v},adelay={int(o1*1000)}:all=1[v1]")
ch.append(f"[1:a]atempo={S},{v},adelay={int(o2*1000)}:all=1[v2]")
ch.append("[v1][v2]amix=inputs=2:normalize=0,aecho=0.8:0.9:35:0.08[voice]")
lab=["[voice]"]
for k,(name,t,vol,dur) in enumerate(sfx):
    inputs+=["-i",f"sfx/{name}.mp3"]
    ch.append(f"[{k+2}:a]atrim=0:{dur},afade=t=out:st={dur*0.5:.2f}:d={dur*0.5:.2f},volume={vol},adelay={int(f(t)*1000)}:all=1[s{k}]")
    lab.append(f"[s{k}]")
ch.append("".join(lab)+f"amix=inputs={len(lab)}:normalize=0,alimiter=limit=0.95,apad,atrim=0:{total:.3f},loudnorm=I=-15:TP=-1.5:LRA=9[mix]")
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(ch),"-map","[mix]","-ar","48000","-ac","2","build/mix_n.wav"],check=True)
json.dump({"anchors":anchors,"total":total},open("build/timeline.json","w"))
