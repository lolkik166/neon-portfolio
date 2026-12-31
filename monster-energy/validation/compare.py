"""Compare the Playwright PNG sequence with the 512 × 908 reference MP4."""
from pathlib import Path
import subprocess, sys, os, csv
import numpy as np
import cv2 as cv
from skimage.metrics import structural_similarity
from concurrent.futures import ThreadPoolExecutor

ffmpeg=os.environ.get('FFMPEG','ffmpeg')
root=Path(__file__).parent.resolve()
run=root/'run'
images=run/'recorded'
def execute(*args):
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y',*map(str,args)],check=True)

def prepare(source):
    if not (images/'1014.png').exists():
        raise SystemExit('Run node validation/capture.cjs first')
    for folder in ['source','site']:
        (run/folder).mkdir(exist_ok=True,parents=True)
    execute('-i',source,'-an','-vsync',0,'-start_number',0,'-compression_level',3,
            '-vf','scale=in_color_matrix=bt709:out_range=full,format=rgb24',run/'source/%04d.png')
    execute('-framerate',30,'-start_number',0,'-i',images/'%04d.png',
            '-vf','scale=512:253:flags=area,format=bgr0','-c:v','ffv1','-level',3,
            '-threads',5,run/'site.mkv')
    execute('-i',run/'site.mkv','-vsync',0,'-pix_fmt','rgb24','-start_number',0,
            '-compression_level',3,run/'site/%04d.png')

mask=np.ones((253,512),dtype=bool)
mask[:2]=False
mask[-2:]=False
mask[:,:3]=False
mask[:,508:]=False
mask[34:71,475:505]=False
mask[194:239,422:]=False
mask[235:,451:]=False
win=cv.erode(mask.astype('uint8'),np.ones((7,7),'uint8')).astype(bool)
frames=[*range(45,904),*range(954,995)]
def measure(frame):
    name=f'{frame:04d}.png'
    src=cv.imread(str(run/'source'/name))[332:585]
    site=cv.imread(str(run/'site'/name))
    assert src.shape==site.shape==(253,512,3)
    diff=np.abs(src.astype(np.int16)-site)
    gray=lambda a:cv.cvtColor(a,cv.COLOR_BGR2GRAY)
    raw,ssim=structural_similarity(gray(src),gray(site),full=True,data_range=255)
    return [ssim[win].mean(),(diff.max(-1)[mask]>20).mean()*100,
            diff[mask].mean(),(diff.max(-1)[mask]>0).mean()*100,raw]

if __name__=='__main__':
    if len(sys.argv)>1:
        prepare(Path(sys.argv[1]).resolve())
    with ThreadPoolExecutor(max_workers=5) as pool:
        results=list(pool.map(measure,frames))
    with (run/'scores.csv').open('w',encoding='utf-8-sig',newline='') as fout:
        out=csv.writer(fout)
        out.writerow(['frame','ssim','pixel_diff_20_pct','rgb_mae','pixel_diff_0_pct','unmasked_ssim'])
        for frame,v in zip(frames,results):
            out.writerow([frame,*v])
    print('SSIM / Diff > 20 / MAE / Diff > 0 / SSIM without a mask')
    print(np.mean(results,axis=0))
