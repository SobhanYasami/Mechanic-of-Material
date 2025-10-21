"use client";

import { useState, useEffect, useRef } from "react";

export default function RodThermalExpansionCanvas() {
	const [L, setL] = useState(2.0); // m
	const [D, setD] = useState(0.05); // m
	const [E, setE] = useState(200e9); // Pa
	const [alphaT, setAlphaT] = useState(12e-6); // 1/°C
	const [gap, setGap] = useState(0.002); // m
	const [deltaT, setDeltaT] = useState(0); // °C

	const [Lnew, setLnew] = useState(L);
	const [forceC, setForceC] = useState(0);
	const [touchingC, setTouchingC] = useState(false);

	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const animationRef = useRef<number>();

	// Compute expansion and contact
	useEffect(() => {
		const L_expanded = L * (1 + alphaT * deltaT);
		setLnew(L_expanded);

		const expansion = L_expanded - L;
		if (expansion >= gap) {
			setTouchingC(true);
			const strain = (expansion - gap) / L;
			const stress = E * strain;
			const F = stress * (Math.PI * (D / 2) ** 2);
			setForceC(F);
		} else {
			setTouchingC(false);
			setForceC(0);
		}
	}, [L, D, E, alphaT, gap, deltaT]);

	// Scale: 1 mm real = 100 mm
	const scale = 300; // 1 m = 10000 px
	const baseLengthPx = L * scale;
	const gapPx = gap * scale * 10;
	const originX = 100;
	const baselineY = 180;

	// Smooth animation between old and new rod length
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let currentLength = baseLengthPx;
		let targetLength = Lnew * scale;
		let animationProgress = 0;
		const duration = 500; // ms

		const startTime = performance.now();

		const animate = (time: number) => {
			const elapsed = time - startTime;
			animationProgress = Math.min(elapsed / duration, 1);
			const rodLengthPx =
				baseLengthPx +
				(targetLength - baseLengthPx) *
					(0.5 - 0.5 * Math.cos(Math.PI * animationProgress)); // ease-in-out

			// Clear canvas
			ctx.clearRect(0, 0, canvas.width, canvas.height);

			// Draw baseline
			ctx.strokeStyle = "#666";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(0, baselineY);
			ctx.lineTo(canvas.width, baselineY);
			ctx.stroke();

			// Draw supports A, B, C
			ctx.fillStyle = "#444";
			// Support A
			ctx.fillRect(originX - 10, baselineY - 80, 20, 80);
			// Support B (fixed middle)
			ctx.fillRect(originX + baseLengthPx - 30, baselineY - 40, 10, 40);
			// Support C (gap from B)
			ctx.fillRect(originX + baseLengthPx + gapPx - 0, baselineY - 80, 20, 80);

			// Draw rod
			ctx.fillStyle = touchingC ? "#f87171" : "#3b82f6";
			ctx.fillRect(originX, baselineY - 60, rodLengthPx, 30);

			// Labels
			ctx.fillStyle = "#000";
			ctx.font = "14px sans-serif";
			ctx.fillText("A", originX - 5, baselineY - 90);
			ctx.fillText("B", originX + baseLengthPx - 5, baselineY - 90);
			ctx.fillText("C", originX + baseLengthPx + gapPx - 5, baselineY - 90);

			// Gap label
			ctx.fillText(
				`Gap = ${(gap * 1000).toFixed(1)} mm`,
				originX + baseLengthPx + 25,
				baselineY - 40,
			);

			// Temperature and scale info
			ctx.fillText(`ΔT = ${deltaT} °C`, 20, 30);
			ctx.fillText(`Scale: 1 mm real = 10 px`, 20, 50);

			// Draw force arrow if touching C
			if (touchingC) {
				const arrowX = originX + baseLengthPx + gapPx + 10;
				const arrowY = baselineY - 85;

				ctx.strokeStyle = "red";
				ctx.fillStyle = "red";
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.moveTo(arrowX, arrowY);
				ctx.lineTo(arrowX + 60, arrowY);
				ctx.stroke();

				// Arrowhead
				ctx.beginPath();
				ctx.moveTo(arrowX + 60, arrowY);
				ctx.lineTo(arrowX + 50, arrowY - 5);
				ctx.lineTo(arrowX + 50, arrowY + 5);
				ctx.closePath();
				ctx.fill();

				ctx.fillStyle = "red";
				ctx.fillText("F", arrowX + 70, arrowY + 5);
			}

			if (animationProgress < 1) {
				animationRef.current = requestAnimationFrame(animate);
			}
		};

		cancelAnimationFrame(animationRef.current || 0);
		animationRef.current = requestAnimationFrame(animate);

		return () => cancelAnimationFrame(animationRef.current || 0);
	}, [L, Lnew, gap, deltaT, touchingC]);

	return (
		<div className='flex flex-col items-center gap-6 p-8 bg-gray-50 dark:bg-gray-900 min-h-screen'>
			<h1 className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
				Thermal Expansion of a Constrained Rod (Canvas)
			</h1>

			{/* Controls */}
			<div className='grid grid-cols-2 sm:grid-cols-3 gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md'>
				<label className='flex flex-col'>
					Length L (m)
					<input
						type='number'
						step='0.01'
						value={L}
						onChange={(e) => setL(parseFloat(e.target.value))}
						className='input'
					/>
				</label>
				<label className='flex flex-col'>
					Diameter D (m)
					<input
						type='number'
						step='0.001'
						value={D}
						onChange={(e) => setD(parseFloat(e.target.value))}
						className='input'
					/>
				</label>
				<label className='flex flex-col'>
					E (GPa)
					<input
						type='number'
						step='1'
						value={E / 1e9}
						onChange={(e) => setE(parseFloat(e.target.value) * 1e9)}
						className='input'
					/>
				</label>
				<label className='flex flex-col'>
					α (×10⁻⁶ /°C)
					<input
						type='number'
						step='1'
						value={alphaT * 1e6}
						onChange={(e) => setAlphaT(parseFloat(e.target.value) * 1e-6)}
						className='input'
					/>
				</label>
				<label className='flex flex-col'>
					Gap gp (m)
					<input
						type='number'
						step='0.0001'
						value={gap}
						onChange={(e) => setGap(parseFloat(e.target.value))}
						className='input'
					/>
				</label>
				<label className='flex flex-col'>
					ΔT (°C)
					<input
						type='range'
						min='-50'
						max='200'
						step='1'
						value={deltaT}
						onChange={(e) => setDeltaT(parseFloat(e.target.value))}
					/>
					<span className='text-center'>{deltaT}°C</span>
				</label>
			</div>

			{/* Canvas */}
			<canvas
				ref={canvasRef}
				width={1000}
				height={300}
				className='bg-white dark:bg-gray-800 border border-gray-400 rounded-md shadow-md'
			></canvas>

			{/* Results */}
			<div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md'>
				<p>
					<strong>Expanded Length:</strong> {Lnew.toFixed(5)} m
				</p>
				<p>
					<strong>Status:</strong>{" "}
					{touchingC ? (
						<span className='text-red-500 font-semibold'>
							Rod touches support C
						</span>
					) : (
						<span className='text-green-600 font-semibold'>Free expansion</span>
					)}
				</p>
				{touchingC && (
					<p>
						<strong>Force at C:</strong> {(forceC / 1000).toFixed(2)} kN
					</p>
				)}
			</div>
		</div>
	);
}
