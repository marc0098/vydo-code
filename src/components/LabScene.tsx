import Image from 'next/image'

type Scene = 'stories' | 'ugc' | 'code' | 'sites' | 'sheets'

export function LabScene({ scene }: { scene: Scene }) {
  return (
    <div className={'lab-scene scene-' + scene} aria-hidden="true">
      {scene === 'stories' && (
        <>
          {['31', 'influencer/100', 'influencer/1'].map((file, i) => (
            <div className="scene-print" key={file}>
              <Image src={'/story-lab/' + file + '-sm.webp'} alt="" width={180} height={320} unoptimized />
              <b>{['Unhas do mês', 'bom dia!', 'meu café'][i]}</b>
            </div>
          ))}
        </>
      )}
      {scene === 'ugc' && (
        <>
          <div className="scene-camera">
            <Image src="/story-lab/influencer/0-sm.webp" alt="" width={180} height={320} unoptimized />
            <b>● REC</b>
          </div>
          <div className="scene-script"><b>Cena 01</b><span>O primeiro gole.</span><i/><i/></div>
        </>
      )}
      {scene === 'code' && (
        <div className="scene-window">
          <code><b>const</b> lab = {'{'}<br/>　ideia: <em>'sua'</em>,<br/>　café: <em>Infinity</em><br/>{'}'}<br/><b>lab</b>.criar() <i>_</i></code>
        </div>
      )}
      {scene === 'sites' && (
        <div className="scene-window">
          <Image src="/criador-de-sites/fotos/modelos/photo-1495474472287-4d71bcdd2085.webp" width={260} height={210} alt="" />
          <b>Café<br/>de casa.</b><small>Ver cardápio ↗</small>
        </div>
      )}
      {scene === 'sheets' && (
        <div className="scene-window">
          <strong>Visão geral</strong>
          <div className="scene-chart">
            {[36,55,40,68,58,87,99].map(height=><i key={height} style={{height:height+'%'}} />)}
          </div>
        </div>
      )}
    </div>
  )
}
