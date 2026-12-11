import { useState } from 'react'
import './App.css'

const panoramas = [
  '!4v1796992652692!6m8!1m7!1sCAoSF0NJSE0wb2dLRUlDQWdJQzhvS1hlbmdF!2m2!1d26.77944503049352!2d75.8773749820271!3f280!4f0!5f0.7820865974627469',
  '!4v1796992674660!6m8!1m7!1sCAoSF0NJSE0wb2dLRUlDQWdJQ2tfcUdRM0FF!2m2!1d26.77964611599479!2d75.87705313788686!3f320!4f0!5f0.7820865974627469',
  '!4v1796992703139!6m8!1m7!1sCAoSF0NJSE0wb2dLRUlDQWdJRDRxYkNIeVFF!2m2!1d26.77961058628943!2d75.87812388063145!3f260!4f0!5f0.7820865974627469',
  '!4v1796992726688!6m8!1m7!1sCAoSFkNJSE0wb2dLRUlDQWdJRDRxN0tZRmc.!2m2!1d26.77964611599479!2d75.87705313788686!3f100!4f10!5f0.7820865974627469',
  '!4v1796992767741!6m8!1m7!1sCAoSFkNJSE0wb2dLRUlDQWdJRG1yTGVZZXc.!2m2!1d26.77962216402073!2d75.87701821451824!3f220.50299401197606!4f1.5359281437125674!5f0.4000000000000002',
  '!4v1796992799358!6m8!1m7!1sCAoSF0NJSE0wb2dLRUlDQWdJQ2tfX3VVNFFF!2m2!1d26.77964611599479!2d75.87705313788686!3f260!4f10!5f0.7820865974627469',
]

function StreetView() {
  const [selectedView, setSelectedView] = useState(0)

  return (
    <>
        <div className="view-controls" role="group" aria-label="Campus panoramas">
          {panoramas.map((panorama, index) => (
            <button
              key={panorama}
              type="button"
              aria-pressed={selectedView === index}
              onClick={() => setSelectedView(index)}
            >
              View {index + 1}
            </button>
          ))}
        </div>
        <iframe
          className="panorama"
          src={`https://www.google.com/maps/embed?pb=${panoramas[selectedView]}`}
          title={`Poornima University 360° campus view ${selectedView + 1}`}
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
    </>
  )
}

export default StreetView
