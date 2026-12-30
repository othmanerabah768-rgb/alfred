#!/bin/bash
# Émulateur : la bulle au-dessus d’une autre application, le code, la discussion, la fermeture. Captures dans sortie/.
set -ux
P=dev.alfred.app;mkdir -p sortie;ko=0
cap(){ adb exec-out screencap -p >"sortie/$1.png"; }
haut(){ adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|ResumedActivity'; }
dit(){ if [ "$1" = 0 ];then echo "ok   $2";else echo "FAIL $2";ko=1;fi; }
# centre d’un élément de l’écran, par son texte ou sa description
centre(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1;adb shell cat /sdcard/u.xml | python3 -c "
import sys,re
for n in re.findall(r'<node [^>]*>',sys.stdin.read()):
    a=dict(re.findall(r'([\w-]+)=\"([^\"]*)\"',n))
    if sys.argv[1] in (a.get('text',''),a.get('content-desc','')) or sys.argv[1]==a.get('class','') :
        x,y,z,t=map(int,re.findall(r'\d+',a['bounds']));print((x+z)//2,(y+t)//2);break" "$1"; }
adb logcat -G 16M;adb install -r "$1";adb shell am start -W -n $P/.Principal;sleep 3 # Android 15 remet le droit à zéro avant la première ouverture
# selon la vitesse de l’émulateur, cette remise à zéro arrive plus tard : on redonne le droit jusqu’à ce qu’il tienne 5 s
for i in 1 2 3 4 5 6;do adb shell appops set $P SYSTEM_ALERT_WINDOW allow;sleep 5;adb shell cmd appops get $P SYSTEM_ALERT_WINDOW | grep -q allow && break;done
adb shell am force-stop $P;adb shell am start -W -n $P/.Principal;sleep 20;cap 1-code
adb shell input text essai-123;adb shell input keyevent ENTER;sleep 7;cap 2-accueil
adb shell am start -W -a android.intent.action.DIAL;sleep 4;cap 3-bulle # pas les Paramètres : ils cachent les bulles
adb shell dumpsys activity services $P | grep -E "ServiceRecord|isForeground|startRequested";adb shell cmd appops get $P SYSTEM_ALERT_WINDOW;adb logcat -d | grep -E "Bulle|ForegroundService|FGS|ActivityManager.*dev.alfred" | tail -20
adb shell dumpsys activity services $P | grep -q "ServiceRecord.*Bulle";dit $? "la bulle se lance avec Alfred"
# bulle : collée au bord droit, au tiers de l’écran
S=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1);D=$(adb shell wm density | grep -oE '[0-9]+' | tail -1);W=${S%x*};H=${S#*x}
bx=$((W-32*D/160));by=$((H/3+28*D/160))
adb shell input tap $bx $by;sleep 5;haut | grep -q Fenetre;dit $? "toucher la bulle ouvre la fenêtre";cap 5-discussion
adb shell input text salam;sleep 1;adb shell input keyevent ENTER;sleep 6;cap 6-reponse
adb shell input keyevent BACK;sleep 2;haut | grep -q Fenetre && { adb shell input keyevent BACK;sleep 2; };haut;haut | grep -q -i dialer;dit $? "retour ramène à l’application d’avant";cap 7-apres
adb shell input tap $bx $by;sleep 3;haut | grep -q Fenetre;dit $? "la bulle rouvre la fenêtre";cap 8-rouverte
adb shell input tap $((W/2)) $((H/12));sleep 2;haut | grep -q -i dialer;dit $? "toucher à côté ferme"
sleep 3 # la bulle revient après la fermeture ; un émulateur lent la montre en retard
adb shell input swipe $bx $by 200 $((H/2)) 600;sleep 2;cap 9-deplacee
adb shell dumpsys activity services $P | grep -q "ServiceRecord.*Bulle";dit $? "la bulle est encore là"
adb shell input swipe $((32*D/160)) $((H/2)) $((W/2)) $((H-104*D/160)) 900;sleep 2
adb shell dumpsys activity services $P | grep -q "ServiceRecord.*Bulle";[ $? != 0 ];dit $? "glisser vers ✕ arrête la bulle";cap 10-arretee
adb shell am start -W -n $P/.Principal;sleep 4;haut | grep -q Principal;dit $? "l’icône rouvre Alfred entier";cap 11-entier
adb shell input keyevent BACK;sleep 1;adb shell input keyevent BACK;sleep 2;haut | grep -q Principal;[ $? != 0 ];dit $? "retour à l’accueil d’Alfred : quitte"
adb shell ls /sdcard/Download | grep -q essai-alfred;dit $? "fichier gardé dans Téléchargements"
# radio : le son avance encore 90 s après l’écran éteint, avec le service qui la garde ; avant la relance : la page du site n’a pas la fausse IA. La veille verrouille Alfred, d’où le code
adb shell am start -W -n $P/.Principal;sleep 3;adb shell input tap $((W/2)) $((H*9/10));sleep 3;adb shell input text radio;sleep 1;adb shell input keyevent ENTER;sleep 6;cap 17-radio
adb shell dumpsys activity services $P | grep -q "ServiceRecord.*Radio";dit $? "le service de la radio tourne pendant l’écoute"
adb shell input keyevent HOME;sleep 2;adb shell input keyevent SLEEP;sleep 90
R1=$(adb logcat -d | grep -oE "ESSAI radio=[0-9]+" | tail -1 | grep -oE "[0-9]+$");sleep 15;R2=$(adb logcat -d | grep -oE "ESSAI radio=[0-9]+" | tail -1 | grep -oE "[0-9]+$");echo "radio : $R1 puis $R2 s"
[ "${R1:-0}" -ge 80 ] && [ "${R2:-0}" -gt "${R1:-0}" ];dit $? "la radio continue, écran éteint"
adb shell input keyevent WAKEUP;adb shell wm dismiss-keyguard;sleep 2;adb shell am start -W -n $P/.Principal;sleep 3;cap 18-radio-retour;adb shell input text essai-123;adb shell input keyevent ENTER;sleep 6
# copie de sauvegarde : « copie » dans la discussion ouvre le choix du fichier (Téléchargements ici, Drive chez Othman)
adb shell am start -W -n $P/.Principal;sleep 3;adb shell input tap $((W/2)) $((H*9/10));sleep 3;adb shell input text copie;sleep 1;adb shell input keyevent ENTER;sleep 6;cap 15-copie-choix
R=$(centre SAVE);[ -n "$R" ] || R=$(centre Save);adb shell input tap $R;sleep 6;cap 16-copie-faite;adb logcat -d | grep "ESSAI copie"
adb shell cat /sdcard/Download/alfred-copie.json | python3 -c "import sys,json;o=json.load(sys.stdin);assert o['alfred']==1 and o['ct'] and o['docs']=={}";dit $? "copie de sauvegarde écrite dans le fichier choisi"
adb logcat -d | grep "ESSAI copie" | grep -q '"relu":true';dit $? "copie relue identique"
# relancé à neuf : la page vient maintenant du service worker (version du site)
for i in 1 2 3 4 5 6;do adb logcat -d | grep -q "ESSAI sw=pret" && break;sleep 5;done
adb shell am force-stop $P;adb shell am start -W -n $P/.Principal;sleep 10;cap 12-relance;adb shell input text essai-123;adb shell input keyevent ENTER;sleep 6;cap 13-relance-ouvert
adb shell am start -W -a android.intent.action.DIAL;sleep 3;cap 14-bulle
adb logcat -d | grep -v 'ESSAI radio' | grep -E 'Alfred|AndroidRuntime: |ActivityTaskManager.*dev.alfred|Background activity' | tail -80 >sortie/journal.txt;cat sortie/journal.txt
adb logcat -d | grep 'ESSAI ' | grep -v 'ESSAI radio' >>sortie/journal.txt # les premiers messages ne sont plus dans les 80 dernières lignes
for k in lecon=200 sw=pret mode=plein;do grep -q "ESSAI $k" sortie/journal.txt;dit $? "$k";done
grep -q "ESSAI origine=https://othmanerabah768-rgb.github.io" sortie/journal.txt;dit $? "même origine que le site"
! grep -q "FATAL EXCEPTION" sortie/journal.txt;dit $? "aucun plantage"
exit $ko
