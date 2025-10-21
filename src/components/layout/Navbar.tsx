"use client";

import { useState } from "react";
import Link from "next/link";
import { CgMenuRightAlt } from "react-icons/cg";
import { RiCloseLargeFill } from "react-icons/ri";

export default function Navbar() {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<nav className='bg-white h-[60px] dark:bg-gray-900 shadow-md fixed w-full z-50'>
			<div className='mx-auto max-w-7xl'>
				<div className='flex justify-between h-16'>
					{/* Logo */}
					<div className='flex items-center'>
						<Link
							href='/'
							className='text-2xl font-bold text-blue-600 dark:text-blue-400'
						>
							MMT
						</Link>
					</div>

					{/* Desktop Menu */}
					<div className='hidden md:flex items-center space-x-6'>
						<Link
							href='/axial-force'
							className='text-gray-700 dark:text-gray-200 hover:text-blue-500'
						>
							Axial Force
						</Link>
						<Link
							href='/bending-moment'
							className='text-gray-700 dark:text-gray-200 hover:text-blue-500'
						>
							Bending Moment
						</Link>
						<Link
							href='/services'
							className='text-gray-700 dark:text-gray-200 hover:text-blue-500'
						>
							Services
						</Link>
						<Link
							href='/contact'
							className='text-gray-700 dark:text-gray-200 hover:text-blue-500'
						>
							Contact
						</Link>
					</div>

					{/* Mobile Menu Button */}
					<div className='flex md:hidden items-center'>
						<button
							onClick={() => setIsOpen(!isOpen)}
							className='text-gray-700 dark:text-gray-200 hover:text-blue-500'
						>
							{isOpen ? (
								<RiCloseLargeFill size={24} />
							) : (
								<CgMenuRightAlt size={24} />
							)}
						</button>
					</div>
				</div>
			</div>

			{/* Mobile Menu Dropdown */}
			{isOpen && (
				<div className='md:hidden bg-white dark:bg-gray-900 px-4 pb-3 space-y-2'>
					<Link
						href='/'
						className='block text-gray-700 dark:text-gray-200 hover:text-blue-500'
						onClick={() => setIsOpen(false)}
					>
						Home
					</Link>
					<Link
						href='/about'
						className='block text-gray-700 dark:text-gray-200 hover:text-blue-500'
						onClick={() => setIsOpen(false)}
					>
						About
					</Link>
					<Link
						href='/services'
						className='block text-gray-700 dark:text-gray-200 hover:text-blue-500'
						onClick={() => setIsOpen(false)}
					>
						Services
					</Link>
					<Link
						href='/contact'
						className='block text-gray-700 dark:text-gray-200 hover:text-blue-500'
						onClick={() => setIsOpen(false)}
					>
						Contact
					</Link>
				</div>
			)}
		</nav>
	);
}
