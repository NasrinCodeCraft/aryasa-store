"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import useToggleState from "@lib/hooks/use-toggle-state"
import { ArrowRightMini, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text, clx } from "@modules/common/components/ui"
import { Fragment } from "react"

import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { Locale } from "@lib/data/locales"
import Image from "next/image"

const SideMenuItems = [
  {
    name: "خانه",
    href: "/",
    icon: "⌂",
  },
  {
    name: "فروشگاه",
    href: "/store",
    icon: "▦",
  },
  {
    name: "آجر",
    href: "/store?category=Brick",
    icon: "▤",
  },
  {
    name: "سیمان",
    href: "/store?category=Cement",
    icon: "◈",
  },
  {
    name: "گچ",
    href: "/store?category=Gypsum",
    icon: "◇",
  },
  {
    name: "بلوک",
    href: "/store?category=Block",
    icon: "▧",
  },
  {
    name: "حساب کاربری",
    href: "/account",
    icon: "◎",
  },
  {
    name: "سبد خرید",
    href: "/cart",
    icon: "□",
  },
]

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
}

const SideMenu = ({ regions, locales, currentLocale }: SideMenuProps) => {
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()

  // @ts-ignore
  return (
    <div className="h-full" dir="rtl">
      <Popover className="flex h-full">
        {({ open, close }) => (
          <>
            {/* =========================
                MENU BUTTON
            ========================== */}
            <Popover.Button
              data-testid="nav-menu-button"
              className={clx(
                "group flex h-full items-center gap-2",
                "px-3",
                "text-sm font-semibold",
                "text-[#172554]",
                "transition-all duration-200",
                "hover:text-[#1A237E]",
                "focus:outline-none"
              )}
            >
              <span
                className={clx(
                  "flex flex-col gap-[4px]",
                  "transition-transform duration-200",
                  open && "scale-95"
                )}
              >
                <span className="h-[2px] w-5 rounded-full bg-current transition-all" />
                <span className="h-[2px] w-3.5 rounded-full bg-current transition-all group-hover:w-5" />
                <span className="h-[2px] w-4 rounded-full bg-current transition-all" />
              </span>

              <span>منو</span>
            </Popover.Button>

            {/* =========================
                BACKDROP
            ========================== */}
            {open && (
              <div
                className="
                  fixed inset-0 z-[50]
                  bg-[#07102D]/20
                  backdrop-blur-[3px]
                "
                onClick={close}
                data-testid="side-menu-backdrop"
              />
            )}

            {/* =========================
                MENU
            ========================== */}
            <Transition
              show={open}
              as={Fragment}
              enter="transition ease-out duration-300"
              enterFrom="opacity-0 translate-x-6"
              enterTo="opacity-100 translate-x-0"
              leave="transition ease-in duration-200"
              leaveFrom="opacity-100 translate-x-0"
              leaveTo="opacity-0 translate-x-6"
            >
              <PopoverPanel
                static
                className="
                  fixed
                  right-0
                  top-0
                  z-[51]
                  h-dvh
                  w-full
                  max-w-[390px]
                  p-3
                  sm:p-4
                "
              >
                <div
                  data-testid="nav-menu-popup"
                  className="
                    flex h-full flex-col
                    overflow-hidden
                    rounded-[28px]
                    border border-white/10
                    bg-[#07102D]
                    text-white
                    shadow-[0_20px_70px_rgba(7,16,45,0.35)]
                  "
                >
                  {/* =========================
                      HEADER
                  ========================== */}
                  <div
                    className="
                      relative
                      overflow-hidden
                      border-b border-white/10
                      px-6 pb-5 pt-6
                    "
                  >
                    {/* Decorative circles */}
                    <div
                      className="
                        pointer-events-none
                        absolute -left-16 -top-16
                        size-40 rounded-full
                        bg-[#9C27B0]/20
                        blur-2xl
                      "
                    />

                    <div
                      className="
                        pointer-events-none
                        absolute -right-16 -bottom-20
                        size-40 rounded-full
                        bg-[#1A237E]/50
                        blur-2xl
                      "
                    />

                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-3">

                        <div>
                          <p className="text-base font-black">آریاسا</p>

                          <p className="mt-0.5 text-[10px] font-medium text-white/45">
                            فروشگاه مصالح ساختمانی
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid="close-menu-button"
                        onClick={close}
                        className="
                          flex size-10 items-center justify-center
                          rounded-full
                          border border-white/10
                          bg-white/5
                          text-white/70
                          transition-all duration-200
                          hover:bg-white/10
                          hover:text-white
                        "
                      >
                        <XMark className="size-5" />
                      </button>
                    </div>
                  </div>

                  {/* =========================
                      NAVIGATION
                  ========================== */}

                  <div
                    className="
    flex-1
    overflow-y-auto
    px-4
    py-5

    [&::-webkit-scrollbar]:w-1.5
    [&::-webkit-scrollbar-track]:bg-transparent
    [&::-webkit-scrollbar-thumb]:rounded-full
    [&::-webkit-scrollbar-thumb]:bg-white/20
    hover:[&::-webkit-scrollbar-thumb]:bg-white/30
  "
                  >
                    <p
                      className="
                        mb-3 px-2
                        text-[10px]
                        font-bold
                        tracking-wide
                        text-white/35
                      "
                    >
                      دسترسی سریع
                    </p>

                    <ul className="space-y-1.5">
                      {SideMenuItems.map((item, index) => (
                        <li key={item.href}>
                          <LocalizedClientLink
                            href={item.href}
                            onClick={close}
                            data-testid={`${item.name}-link`}
                            className="
                              group
                              flex items-center gap-3
                              rounded-2xl
                              px-3 py-3
                              text-right
                              transition-all duration-200
                              hover:bg-white/[0.07]
                            "
                          >
                            {/* Icon */}
                            <span
                              className="
                                flex size-10 shrink-0
                                items-center justify-center
                                rounded-xl
                                bg-white/[0.06]
                                text-sm font-bold
                                text-white/55
                                transition-all duration-200
                                group-hover:bg-[#9C27B0]
                                group-hover:text-white
                              "
                            >
                              {item.icon}
                            </span>

                            {/* Title */}
                            <span
                              className="
                                flex-1
                                text-sm font-semibold
                                text-white/80
                                transition-colors
                                group-hover:text-white
                              "
                            >
                              {item.name}
                            </span>

                            {/* Arrow */}
                            <span
                              className="
                                text-xs
                                text-white/20
                                transition-all duration-200
                                group-hover:-translate-x-1
                                group-hover:text-[#C86BD3]
                              "
                            >
                              ←
                            </span>
                          </LocalizedClientLink>

                          {/* Category separator */}
                          {index === 1 && (
                            <div className="my-3 border-t border-white/[0.06]" />
                          )}
                        </li>
                      ))}
                    </ul>

                    {/* =========================
                        CTA
                    ========================== */}
                    <div
                      className="
                        relative mt-6
                        overflow-hidden
                        rounded-[22px]
                        bg-gradient-to-br
                        from-[#9C27B0]
                        to-[#642080]
                        p-5
                      "
                    >
                      <div
                        className="
                          pointer-events-none
                          absolute -left-10 -top-10
                          size-28 rounded-full
                          bg-white/10
                        "
                      />

                      <div className="relative">
                        <p className="text-sm font-black text-white">
                          مصالح مورد نیازتان را پیدا کنید
                        </p>

                        <p className="mt-1.5 text-[10px] leading-5 text-white/65">
                          انواع آجر، سیمان، گچ و بلوک را در فروشگاه آریاسا
                          مشاهده کنید.
                        </p>

                        <LocalizedClientLink
                          href="/store"
                          onClick={close}
                          className="
                            mt-4 inline-flex
                            h-9 items-center
                            rounded-xl
                            bg-white
                            px-4
                            text-[11px]
                            font-bold
                            text-[#1A237E]
                            transition-all
                            hover:bg-white/90
                          "
                        >
                          مشاهده فروشگاه
                        </LocalizedClientLink>
                      </div>
                    </div>
                  </div>

                  {/* =========================
                      FOOTER
                  ========================== */}
                  <div
                    className="
                      border-t border-white/10
                      px-5 py-5
                    "
                  >
                    {/* Language */}
                    {!!locales?.length && (
                      <div
                        className="
                          mb-3
                          flex items-center justify-between
                          rounded-2xl
                          bg-white/[0.04]
                          px-4 py-3
                          transition-colors
                          hover:bg-white/[0.07]
                        "
                        onMouseEnter={languageToggleState.open}
                        onMouseLeave={languageToggleState.close}
                      >
                        <LanguageSelect
                          toggleState={languageToggleState}
                          locales={locales}
                          currentLocale={currentLocale}
                        />

                        <ArrowRightMini
                          className={clx(
                            "size-4 text-white/40 transition-transform duration-200",
                            languageToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                    )}

                    {/* Country */}
                    <div
                      className="
                        flex items-center justify-between
                        rounded-2xl
                        bg-white/[0.04]
                        px-4 py-3
                        transition-colors
                        hover:bg-white/[0.07]
                      "
                      onMouseEnter={countryToggleState.open}
                      onMouseLeave={countryToggleState.close}
                    >
                      {regions && (
                        <CountrySelect
                          toggleState={countryToggleState}
                          regions={regions}
                        />
                      )}

                      <ArrowRightMini
                        className={clx(
                          "size-4 text-white/40 transition-transform duration-200",
                          countryToggleState.state ? "-rotate-90" : ""
                        )}
                      />
                    </div>

                    <Text
                      className="
                        mt-4
                        text-center
                        text-[9px]
                        text-white/25
                      "
                    >
                      © {new Date().getFullYear()} آریاسا
                    </Text>
                  </div>
                </div>
              </PopoverPanel>
            </Transition>
          </>
        )}
      </Popover>
    </div>
  )
}

export default SideMenu
