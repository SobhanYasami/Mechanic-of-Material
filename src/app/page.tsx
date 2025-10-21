import Image from "next/image";
import bg from "@/assets/maxresdefault.jpg";

export default function Home() {
	return (
		<div className='relative min-h-[calc(100vh_-_40px)]'>
			<Image
				src={bg}
				alt='mechanic of material'
				fill
				className='bg-center'
			/>
		</div>
	);
}
