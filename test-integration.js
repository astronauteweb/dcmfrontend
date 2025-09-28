/**
 * Test d'intégration Frontend ↔ Backend
 * Valide la communication avec les nouveaux endpoints
 */

const API_BASE_URL = 'http://localhost:8000';

async function testApiIntegration() {
    console.log('🧪 TESTS D\'INTÉGRATION FRONTEND ↔ BACKEND');
    console.log('=' .repeat(50));

    try {
        // Test 1: Récupérer les services
        console.log('\n=== TEST 1: Services ===');
        const servicesResponse = await fetch(`${API_BASE_URL}/api/services`);
        if (servicesResponse.ok) {
            const services = await servicesResponse.json();
            console.log(`✓ Services récupérés: ${services.length}`);
            if (services.length > 0) {
                console.log(`  Exemple: ${services[0].name} (${services[0].duration_minutes}min)`);
            }
        } else {
            console.log(`❌ Erreur services: ${servicesResponse.status}`);
        }

        // Test 2: Créneaux disponibles
        console.log('\n=== TEST 2: Créneaux disponibles ===');
        const slotsResponse = await fetch(`${API_BASE_URL}/api/slots?service_id=1&date=2024-09-04`);
        if (slotsResponse.ok) {
            const slots = await slotsResponse.json();
            console.log(`✓ Créneaux récupérés: ${slots.length}`);
            
            // Vérifier les créneaux horaires attendus
            const expectedSlots = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
            const foundSlots = slots.map(slot => {
                const date = new Date(slot.start_time);
                return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
            });
            
            console.log(`  Créneaux trouvés: ${foundSlots.join(', ')}`);
            
            // Vérifier que les créneaux correspondent aux heures fixes
            const validSlots = foundSlots.filter(slot => expectedSlots.includes(slot));
            console.log(`✓ Créneaux valides: ${validSlots.length}/${foundSlots.length}`);
            
        } else {
            console.log(`❌ Erreur créneaux: ${slotsResponse.status}`);
        }

        // Test 3: Disponibilités praticien
        console.log('\n=== TEST 3: Disponibilités praticien ===');
        const availResponse = await fetch(`${API_BASE_URL}/api/availability/3?date=2024-09-04`);
        if (availResponse.ok) {
            const availabilities = await availResponse.json();
            console.log(`✓ Disponibilités récupérées: ${availabilities.length}`);
            
            availabilities.forEach((avail, index) => {
                const start = new Date(avail.start_datetime);
                const end = new Date(avail.end_datetime);
                console.log(`  ${index + 1}. ${start.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})} - ${end.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}`);
            });
        } else {
            console.log(`❌ Erreur disponibilités: ${availResponse.status}`);
        }

        // Test 4: Création de disponibilité
        console.log('\n=== TEST 4: Création disponibilité ===');
        const createData = {
            practitioner_id: 3,
            date: "2024-09-05",
            time_slots: [
                { start: "09:00", end: "12:00" },
                { start: "14:00", end: "17:00" }
            ]
        };

        const createResponse = await fetch(`${API_BASE_URL}/api/availability/daily`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(createData)
        });

        if (createResponse.ok) {
            const created = await createResponse.json();
            console.log(`✓ Disponibilités créées: ${created.length}`);
            created.forEach((avail, index) => {
                const start = new Date(avail.start_datetime);
                const end = new Date(avail.end_datetime);
                console.log(`  ${index + 1}. ${start.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})} - ${end.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}`);
            });
        } else {
            const error = await createResponse.text();
            console.log(`❌ Erreur création: ${createResponse.status} - ${error}`);
        }

    } catch (error) {
        console.log(`❌ Erreur réseau: ${error.message}`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ Tests d\'intégration terminés');
}

// Exécuter les tests
testApiIntegration();
