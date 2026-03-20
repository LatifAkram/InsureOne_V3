export default function AnimatedBlobs() {
  return (
    <>
      <div
        className="fixed top-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full opacity-60 -z-10"
        style={{
          background: 'linear-gradient(135deg, #2F2960, #1E1A40)',
          filter: 'blur(80px)',
          animation: 'blobFloat 12s ease-in-out infinite',
        }}
      />
      <div
        className="fixed top-[40%] right-[-10%] w-[350px] h-[350px] rounded-full opacity-40 -z-10"
        style={{
          background: 'linear-gradient(135deg, #50A9D3, #388FCD)',
          filter: 'blur(80px)',
          animation: 'blobFloat 12s ease-in-out infinite 4s',
        }}
      />
      <div
        className="fixed bottom-[-10%] left-[30%] w-[300px] h-[300px] rounded-full opacity-30 -z-10"
        style={{
          background: 'linear-gradient(135deg, #B87DD9, #A25CCC)',
          filter: 'blur(80px)',
          animation: 'blobFloat 12s ease-in-out infinite 8s',
        }}
      />
    </>
  )
}
