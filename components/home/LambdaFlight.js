import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { flyToLambda } from '@/lib/lambda-flight'

// Mount it to run it. The children are the caption under the lambda.
export default function LambdaFlight({ codeRef, paneRef, onDone, children }) {
  const overlayRef = useRef(null)
  const canvasRef = useRef(null)
  const [phase, setPhase] = useState('forming')

  useEffect(
    () =>
      flyToLambda({
        overlay: overlayRef.current,
        canvas: canvasRef.current,
        code: codeRef.current,
        pane: paneRef.current,
        onPhase: (next) => (next === 'done' ? onDone() : setPhase(next)),
      }),
    // Once per mount
    []
  )

  return createPortal(
    <div ref={overlayRef} aria-hidden="true" className="fixed inset-0 z-50">
      <canvas ref={canvasRef} className="h-full w-full" />
      <p className="lambda-caption" data-phase={phase}>
        <span>{children}</span>
      </p>
    </div>,
    document.body
  )
}
