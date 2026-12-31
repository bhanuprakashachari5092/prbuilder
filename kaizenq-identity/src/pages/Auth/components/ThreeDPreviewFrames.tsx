import React from 'react'
import resumeMockupPng from '../../../assets/images/resume-mockup.png'
import portfolioMockupPng from '../../../assets/images/portfolio-mockup.png'

/** Side panel of the sign-in card: the two things an account is for. */
export const ThreeDPreviewFrames: React.FC = () => (
  <div className="relative h-full min-h-[600px] overflow-hidden bg-[#2563EB] text-white p-10">
    <p className="text-3xl font-extrabold tracking-tight leading-tight max-w-sm">
      One set of details, a resume and a portfolio.
    </p>
    <p className="mt-3 text-base leading-relaxed text-[#DCE9FF] max-w-sm">
      Your work is saved to your account, so you can pick it up on any device.
    </p>
    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[62%] [perspective:1100px]">
      <div className="absolute left-8 top-6 w-[78%] [transform:rotateY(18deg)_rotateX(8deg)]">
        <img src={portfolioMockupPng} alt="" className="w-full rounded-xl shadow-2xl animate-float-gentle" />
      </div>
      <div className="absolute right-6 top-20 w-[44%] [transform:rotateY(-20deg)_rotateX(8deg)]">
        <img
          src={resumeMockupPng}
          alt=""
          className="w-full rounded-lg shadow-2xl animate-float-gentle [animation-delay:-2.5s]"
        />
      </div>
    </div>
  </div>
)

export default ThreeDPreviewFrames
