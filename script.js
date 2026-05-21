const allMaps = ['Ascent', 'Breeze', 'Fracture', 'Haven', 'Lotus', 'Pearl', 'Split'];
        
        let matchFormat = '';
        let remainingMaps = [...allMaps];
        let currentAction = "Ban";
        let activeTeam = "";
        let otherTeam = "";
        let picksAndSides = [];
        let deciderWinner = "";
        
        // Dictionary to map internal Team A/B to Custom Names
        let teamNames = { "Team A": "Team A", "Team B": "Team B" };

        // -----------------------------------------
        // State Management
        // -----------------------------------------

        function startVeto(format) {
            matchFormat = format;
            
            // Capture custom names
            const inputA = document.getElementById('team1-input').value.trim().toUpperCase();
            const inputB = document.getElementById('team2-input').value.trim().toUpperCase();
            
            teamNames["Team A"] = inputA !== "" ? inputA : "TEAM A";
            teamNames["Team B"] = inputB !== "" ? inputB : "TEAM B";

            // Update coin faces with custom names
            document.getElementById('coin-front').innerText = teamNames["Team A"];
            document.getElementById('coin-back').innerText = teamNames["Team B"];
            document.getElementById('decider-coin-front').innerText = teamNames["Team A"];
            document.getElementById('decider-coin-back').innerText = teamNames["Team B"];

            hideAllSections();
            showSection('step-1');
        }

        function resetVetoTool() {
            // Reset state variables
            matchFormat = '';
            remainingMaps = [...allMaps];
            picksAndSides = [];
            currentAction = "Ban";
            activeTeam = "";
            otherTeam = "";
            deciderWinner = "";
            
            // Reset Name Inputs
            document.getElementById('team1-input').value = '';
            document.getElementById('team2-input').value = '';
            teamNames = { "Team A": "TEAM A", "Team B": "TEAM B" };

            // Reset UI elements
            document.getElementById('coin').style.transform = 'rotateY(0deg)';
            document.getElementById('toss-result').style.opacity = '0';
            document.getElementById('toss-btn').disabled = false;
            document.getElementById('map-grid').innerHTML = '';

            // Reset Decider UI elements
            document.getElementById('decider-coin').style.transform = 'rotateY(0deg)';
            document.getElementById('decider-toss-result').style.opacity = '0';
            document.getElementById('decider-toss-btn').style.display = 'inline-block';
            document.getElementById('decider-toss-btn').disabled = false;
            document.getElementById('decider-side-buttons').style.display = 'none';
            
            hideAllSections();
            showSection('step-0');
        }

        function hideAllSections() {
            document.querySelectorAll('.section').forEach(sec => {
                sec.classList.remove('active');
            });
        }

        function showSection(id) {
            setTimeout(() => {
                document.getElementById(id).classList.add('active');
            }, 300);
        }

        // -----------------------------------------
        // Coin Toss Logic
        // -----------------------------------------

        function executeCoinToss() {
            const btn = document.getElementById('toss-btn');
            const coin = document.getElementById('coin');
            const resultText = document.getElementById('toss-result');
            
            btn.disabled = true;
            resultText.style.opacity = '0';

            const teams = ["Team A", "Team B"];
            const winner = teams[Math.floor(Math.random() * teams.length)];
            
            const baseRotations = 1800; 
            const extraRotation = (winner === "Team A") ? 0 : 180;
            const totalRotation = baseRotations + extraRotation;

            coin.style.transform = `rotateY(${totalRotation}deg)`;

            setTimeout(() => {
                activeTeam = winner;
                otherTeam = (activeTeam === "Team A") ? "Team B" : "Team A";
                
                resultText.innerText = `${teamNames[activeTeam]} won the toss! They will ban first.`;
                resultText.style.color = (activeTeam === "Team A") ? 'var(--team-a)' : 'var(--team-b)';
                resultText.style.opacity = '1';

                setTimeout(() => {
                    document.getElementById('veto-header').innerText = (matchFormat === 'bo3') ? "Best of 3 Veto" : "Best of 5 Veto";
                    initializeVetoGrid();
                    updateVetoUI();
                    hideAllSections();
                    showSection('step-2');
                }, 2500);

            }, 3000);
        }

        // -----------------------------------------
        // Map Grid & Veto Logic
        // -----------------------------------------

        function initializeVetoGrid() {
            const grid = document.getElementById('map-grid');
            grid.innerHTML = ""; 
            
            allMaps.forEach((map) => {
                const btn = document.createElement('div');
                btn.className = "map-btn";
                btn.id = `map-${map.toLowerCase()}`;
                
                // Load Images
                btn.style.backgroundImage = `url('images/${map.toLowerCase()}.jpeg')`;
                
                const overlay = document.createElement('div');
                overlay.className = "map-name-overlay";
                overlay.innerText = map;
                
                btn.appendChild(overlay);
                btn.onclick = () => handleMapClick(map);
                grid.appendChild(btn);
            });
        }

        function updateVetoUI() {
            const currentStep = picksAndSides.filter(p => p.type === 'Ban').length + picksAndSides.filter(p => p.type === 'Pick').length;
            const instruction = document.getElementById('veto-instruction');
            instruction.style.color = (activeTeam === "Team A") ? 'var(--team-a)' : 'var(--team-b)';
            
            if (matchFormat === 'bo3') {
                if (currentStep < 2) currentAction = "Ban";
                else if (currentStep < 4) currentAction = "Pick";
                else if (currentStep < 6) currentAction = "Ban";
            } else { 
                if (currentStep < 2) currentAction = "Ban";
                else currentAction = "Pick";
            }
            
            instruction.innerText = `${teamNames[activeTeam]}: It's your turn to ${currentAction.toUpperCase()} a map.`;
        }

        function handleMapClick(mapName) {
            const mapBtn = document.getElementById(`map-${mapName.toLowerCase()}`);
            if (mapBtn.classList.contains('banned') || mapBtn.classList.contains('picked')) return;

            if (currentAction === "Ban") {
                executeBan(mapName, mapBtn);
            } else {
                startPickFlow(mapName, mapBtn);
            }
        }

        function executeBan(mapName, mapBtn) {
            remainingMaps = remainingMaps.filter(m => m !== mapName);
            picksAndSides.push({ type: 'Ban', map: mapName, team: activeTeam });
            mapBtn.classList.add('banned');
            checkVetoProgression();
        }

        function startPickFlow(mapName, mapBtn) {
            remainingMaps = remainingMaps.filter(m => m !== mapName);
            const teamColorClass = (activeTeam === "Team A") ? "pick-a" : "pick-b";
            
            mapBtn.classList.add('picked');
            const indicator = document.createElement('div');
            indicator.className = `picked-indicator ${teamColorClass}`;
            indicator.innerText = `${teamNames[activeTeam]} Pick`;
            mapBtn.appendChild(indicator);
            
            sessionStorage.setItem('currentPickMap', mapName);
            sessionStorage.setItem('mapPicker', activeTeam);
            sessionStorage.setItem('sideChooser', otherTeam);

            document.getElementById('side-modal-header').innerText = `${teamNames[otherTeam]}'s Choice`;
            document.getElementById('side-modal-header').style.color = (otherTeam === "Team A") ? 'var(--team-a)' : 'var(--team-b)';
            document.getElementById('side-modal-instruction').innerHTML = 
                `${teamNames[activeTeam]} picked <strong>${mapName.toUpperCase()}</strong>.<br><br>${teamNames[otherTeam]}, choose your starting side.`;
            document.getElementById('side-overlay').classList.add('active');
        }

        function selectSide(side) {
            const mapName = sessionStorage.getItem('currentPickMap');
            const mapPicker = sessionStorage.getItem('mapPicker');
            const sideChooser = sessionStorage.getItem('sideChooser');
            
            picksAndSides.push({
                type: 'Pick',
                map: mapName,
                picker: mapPicker,
                sideTeam: sideChooser,
                sideStart: side
            });
            
            document.getElementById('side-overlay').classList.remove('active');
            setTimeout(checkVetoProgression, 300);
        }

        function checkVetoProgression() {
            const numBans = picksAndSides.filter(p => p.type === 'Ban').length;
            const numPicks = picksAndSides.filter(p => p.type === 'Pick').length;
            
            // Swap turns to the opposite team
            const temp = activeTeam;
            activeTeam = otherTeam;
            otherTeam = temp;

            if (matchFormat === 'bo3' && numPicks === 2 && numBans === 4) {
                calculateDecider();
            } else if (matchFormat === 'bo5' && numPicks === 4 && numBans === 2) {
                calculateDecider();
            } else {
                updateVetoUI();
                
                // Invisible click-lock to prevent accidental double-clicks when turn swaps
                const grid = document.getElementById('map-grid');
                grid.style.pointerEvents = 'none';
                setTimeout(() => {
                    grid.style.pointerEvents = 'auto';
                }, 800); // 0.8 seconds lock
            }
        }

        function calculateDecider() {
            document.getElementById('veto-header').innerText = "Veto Complete";
            document.getElementById('veto-instruction').innerText = "Decider map determined. Tossing coin for side selection...";
            
            const deciderMap = remainingMaps[0];
            const mapBtn = document.getElementById(`map-${deciderMap.toLowerCase()}`);
            mapBtn.classList.add('picked');
            
            const indicator = document.createElement('div');
            indicator.className = `picked-indicator`;
            indicator.style.backgroundColor = '#ccc';
            indicator.style.color = '#000';
            indicator.innerText = `Decider`;
            mapBtn.appendChild(indicator);
            
            // Pop open the Decider Coin Toss Overlay
            setTimeout(() => {
                document.getElementById('decider-overlay').classList.add('active');
            }, 1000);
        }

        // -----------------------------------------
        // Decider Coin Toss Logic
        // -----------------------------------------

        function executeDeciderToss() {
            const btn = document.getElementById('decider-toss-btn');
            const coin = document.getElementById('decider-coin');
            const resultText = document.getElementById('decider-toss-result');
            const sideButtons = document.getElementById('decider-side-buttons');
            
            btn.disabled = true;
            resultText.style.opacity = '0';

            const teams = ["Team A", "Team B"];
            deciderWinner = teams[Math.floor(Math.random() * teams.length)];
            
            const baseRotations = 1800; 
            const extraRotation = (deciderWinner === "Team A") ? 0 : 180;
            const totalRotation = baseRotations + extraRotation;

            coin.style.transform = `rotateY(${totalRotation}deg)`;

            setTimeout(() => {
                resultText.innerText = `${teamNames[deciderWinner]} won the toss! Choose starting side.`;
                resultText.style.color = (deciderWinner === "Team A") ? 'var(--team-a)' : 'var(--team-b)';
                resultText.style.opacity = '1';
                
                // Hide toss button, show side selection buttons
                btn.style.display = 'none';
                sideButtons.style.display = 'flex';
            }, 3000);
        }

        function selectDeciderSide(side) {
            const deciderMap = remainingMaps[0];
            
            picksAndSides.push({
                type: 'Pick',
                map: deciderMap,
                picker: 'Decider (Remainder)',
                sideTeam: deciderWinner,
                sideStart: side
            });

            document.getElementById('decider-overlay').classList.remove('active');
            setTimeout(showSummary, 500);
        }


        // -----------------------------------------
        // Summary & Export Logic
        // -----------------------------------------

        function showSummary() {
            hideAllSections();
            const summaryGrid = document.getElementById('summary-content');
            const pickedMapData = picksAndSides.filter(p => p.type === 'Pick');
            
            const formatText = (matchFormat === 'bo3') ? "Best of 3" : "Best of 5";
            document.getElementById('summary-title').innerText = `Valorant Match Summary (${formatText})`;

            let tableHtml = `<table class="summary-table">
                <thead>
                    <tr><th>Match Map</th><th>Picked By</th><th>Starting Side</th></tr>
                </thead>
                <tbody>`;
                
            pickedMapData.forEach((match, index) => {
                const pickerColor = (match.picker === 'Team A') ? 'var(--team-a)' : 
                                    (match.picker === 'Team B') ? 'var(--team-b)' : '#aaa';
                const sideColor = (match.sideTeam === 'Team A') ? 'var(--team-a)' : 'var(--team-b)';
                
                // Ensure "Decider (Remainder)" stays as text, but translate Team A/B properly
                const displayPicker = teamNames[match.picker] || match.picker;
                const displaySideTeam = teamNames[match.sideTeam] || match.sideTeam;

                tableHtml += `
                    <tr>
                        <td class="map-cell">Map ${index + 1}: ${match.map}</td>
                        <td style="color:${pickerColor}; font-weight:bold;">${displayPicker}</td>
                        <td style="color:${sideColor}; font-weight:bold;">${displaySideTeam} starts ${match.sideStart}</td>
                    </tr>`;
            });
            
            tableHtml += `</tbody></table>`;
            summaryGrid.innerHTML = tableHtml;
            showSection('final-summary');
        }

        function downloadPDF() {
            // Target the specific container holding the title and table
            const element = document.getElementById('pdf-container');
            
            // Generate safe filename using Team Names
            const tA = teamNames["Team A"].replace(/[^a-zA-Z0-9]/g, "");
            const tB = teamNames["Team B"].replace(/[^a-zA-Z0-9]/g, "");
            const fileName = `Veto_${tA}_vs_${tB}_${matchFormat.toUpperCase()}.pdf`;

            // html2pdf configuration
            const opt = {
                margin:       0.5,
                filename:     fileName,
                image:        { type: 'jpeg', quality: 0.98 },
                html2canvas:  { scale: 2, backgroundColor: '#0d0d0d' },
                jsPDF:        { unit: 'in', format: 'letter', orientation: 'landscape' }
            };

            // Generate and download
            html2pdf().set(opt).from(element).save();
        }