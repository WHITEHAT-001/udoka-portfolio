
/* =========================================================
   UDOKA SOLOMON CHIJIOKE
   CYBERSECURITY PORTFOLIO
   JAVASCRIPT
========================================================= */


/* =========================================================
   MOBILE NAVIGATION
========================================================= */

const menuToggle =
    document.getElementById("menuToggle");

const navbar =
    document.querySelector(".navbar");

const navLinks =
    document.querySelectorAll(".nav-links a");


menuToggle.addEventListener("click", () => {

    navbar.classList.toggle("mobile-open");


    if (navbar.classList.contains("mobile-open")) {

        menuToggle.textContent = "✕";

    } else {

        menuToggle.textContent = "☰";

    }

});


/* Close menu after clicking */

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        navbar.classList.remove("mobile-open");

        menuToggle.textContent = "☰";

    });

});



/* =========================================================
   ACTIVE NAVIGATION
========================================================= */

const sections =
    document.querySelectorAll("section[id]");


window.addEventListener("scroll", () => {

    let currentSection = "";


    sections.forEach(section => {

        const sectionTop =
            section.offsetTop - 150;

        const sectionHeight =
            section.offsetHeight;


        if (
            window.scrollY >= sectionTop &&
            window.scrollY <
            sectionTop + sectionHeight
        ) {

            currentSection =
                section.getAttribute("id");

        }

    });


    navLinks.forEach(link => {

        link.classList.remove("active");


        if (
            link.getAttribute("href") ===
            `#${currentSection}`
        ) {

            link.classList.add("active");

        }

    });

});



/* =========================================================
   TERMINAL TYPING EFFECT
========================================================= */

const typingText =
    document.getElementById("typingText");

const terminalOutput =
    document.getElementById("terminalOutput");


const commands = [

    {
        command: "whoami",

        output:
            "Udoka Solomon Chijioke — Cybersecurity Analyst"
    },

    {
        command: "skills",

        output:
            "Network Security • SIEM • Linux • Python • Encryption"
    },

    {
        command: "projects",

        output:
            "Routing • DHCP/DNS • File Encryption • SIEM Monitoring"
    },

    {
        command: "status",

        output:
            "SYSTEM SECURE — CONTINUOUSLY LEARNING"
    }

];


let commandIndex = 0;

let characterIndex = 0;

let isDeleting = false;


function typeCommand() {

    const currentCommand =
        commands[commandIndex].command;


    if (!isDeleting) {


        typingText.textContent =
            currentCommand.substring(
                0,
                characterIndex + 1
            );


        characterIndex++;


        if (
            characterIndex ===
            currentCommand.length
        ) {


            setTimeout(() => {

                terminalOutput.textContent =
                    `→ ${commands[commandIndex].output}`;

            }, 300);


            setTimeout(() => {

                isDeleting = true;

            }, 2500);

        }


    } else {


        typingText.textContent =
            currentCommand.substring(
                0,
                characterIndex - 1
            );


        characterIndex--;


        if (characterIndex === 0) {


            isDeleting = false;


            commandIndex++;


            if (
                commandIndex >=
                commands.length
            ) {

                commandIndex = 0;

            }


            terminalOutput.textContent = "";

        }

    }


    const typingSpeed =
        isDeleting ? 45 : 85;


    setTimeout(
        typeCommand,
        typingSpeed
    );

}


typeCommand();






/* =========================================================
   PROJECT CARD ANIMATION
========================================================= */

const projectCards =
    document.querySelectorAll(".project-card");


const revealObserver =
    new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (
                    entry.isIntersecting
                ) {

                    entry.target.style.opacity =
                        "1";

                    entry.target.style.transform =
                        "translateY(0)";

                    revealObserver.unobserve(
                        entry.target
                    );

                }

            });

        },
        {
            threshold: 0.15
        }
    );


projectCards.forEach(card => {

    card.style.opacity = "0";

    card.style.transform =
        "translateY(30px)";

    card.style.transition =
        "opacity 0.7s ease, transform 0.7s ease";

    revealObserver.observe(card);

});



/* =========================================================
   SKILL CARD ANIMATION
========================================================= */

const skillCards =
    document.querySelectorAll(".skill-card");


const skillObserver =
    new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (
                    entry.isIntersecting
                ) {

                    entry.target.style.opacity =
                        "1";

                    entry.target.style.transform =
                        "translateY(0)";

                    skillObserver.unobserve(
                        entry.target
                    );

                }

            });

        },
        {
            threshold: 0.1
        }
    );


skillCards.forEach((card, index) => {

    card.style.opacity = "0";

    card.style.transform =
        "translateY(25px)";

    card.style.transition =
        `opacity 0.6s ease ${index * 0.08}s,
         transform 0.6s ease ${index * 0.08}s`;

    skillObserver.observe(card);

});



/* =========================================================
   PROJECT CARD 3D EFFECT
========================================================= */

projectCards.forEach(card => {


    card.addEventListener(
        "mousemove",
        event => {


            const rect =
                card.getBoundingClientRect();


            const x =
                event.clientX - rect.left;


            const y =
                event.clientY - rect.top;


            const centerX =
                rect.width / 2;


            const centerY =
                rect.height / 2;


            const rotateX =
                ((y - centerY) /
                    centerY) * -2;


            const rotateY =
                ((x - centerX) /
                    centerX) * 2;


            card.style.transform =
                `translateY(-8px)
                 perspective(700px)
                 rotateX(${rotateX}deg)
                 rotateY(${rotateY}deg)`;

        }
    );


    card.addEventListener(
        "mouseleave",
        () => {

            card.style.transform =
                "translateY(0) perspective(700px) rotateX(0) rotateY(0)";

        }
    );

});



/* =========================================================
   AUTOMATIC YEAR
========================================================= */

const currentYear =
    new Date().getFullYear();


const footerText =
    document.querySelector(
        ".footer-right span"
    );


if (footerText) {

    footerText.textContent =
        `© ${currentYear} Udoka Solomon Chijioke`;

}



/* =========================================================
   CONSOLE MESSAGE
========================================================= */

console.log(`

╔══════════════════════════════════════════╗
║       UDOKA CYBERSECURITY PORTFOLIO      ║
╠══════════════════════════════════════════╣
║                                          ║
║  Cybersecurity Analyst                   ║
║                                          ║
║  Network Security                        ║
║  SIEM & Log Analysis                     ║
║  Linux                                   ║
║  Python                                  ║
║  Data Protection                         ║
║                                          ║
║  Keep learning. Keep securing.           ║
║                                          ║
╚══════════════════════════════════════════╝

`);

